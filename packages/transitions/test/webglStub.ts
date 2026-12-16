import { vi, type Mock } from "vitest";

/** A stand-in for WebGL2RenderingContext, which jsdom lacks. */
export type FakeGL = {
    draws: number;
    /** Last value set per uniform name. */
    uniforms: Map<string, number[]>;
    loseContext: Mock;
    /**
     * Reads whether the canvas that asked for a context last has lost it.
     * Setting it by hand loses (or restores) every canvas, like a GPU reset.
     */
    contextLost: boolean;
    shaderOk: boolean;
    programOk: boolean;
    infoLog: string;
    /** Reported by getParameter(MAX_TEXTURE_SIZE). */
    maxTextureSize: number;
    /** Returned (once) by the next getError call; 0 is NO_ERROR. */
    glError: number;
    [member: string]: unknown;
};

/** Which canvases lost their context. Draws, uniforms and loseContext calls stay shared. */
type LossTracker = {
    /** The canvas that asked for a context last. */
    current: HTMLCanvasElement | null;
    /** The canvas whose WEBGL_lose_context.loseContext() is running. */
    releasing: HTMLCanvasElement | null;
    released: Set<HTMLCanvasElement>;
    lostByHand: boolean;
    isLost(canvas: HTMLCanvasElement | null): boolean;
};

function createFakeGL(overrides: Partial<FakeGL>): { gl: FakeGL; loss: LossTracker } {
    const loss: LossTracker = {
        current: null,
        releasing: null,
        released: new Set(),
        lostByHand: false,
        isLost(canvas) {
            return this.lostByHand || (canvas !== null && this.released.has(canvas));
        },
    };

    const setUniform = (location: { name: string }, ...values: number[]) => {
        gl.uniforms.set(location.name, values);
    };
    const gl = {
        draws: 0,
        uniforms: new Map(),
        loseContext: vi.fn(() => {
            const canvas = loss.releasing ?? loss.current;
            if (canvas) loss.released.add(canvas);
            else loss.lostByHand = true;
        }),
        get contextLost() {
            return loss.isLost(loss.current);
        },
        set contextLost(lost: boolean) {
            loss.lostByHand = lost;
            if (!lost) loss.released.clear();
        },
        shaderOk: true,
        programOk: true,
        infoLog: "",
        maxTextureSize: 4096,
        glError: 0,
        NO_ERROR: 0,
        MAX_TEXTURE_SIZE: 0x0d33,
        getError: () => {
            const error = gl.glError;
            gl.glError = 0;
            return error;
        },
        getParameter: (name: number) => (name === 0x0d33 ? gl.maxTextureSize : null),
        drawArrays: () => {
            gl.draws++;
        },
        isContextLost: () => gl.contextLost,
        getExtension: (name: string) =>
            name === "WEBGL_lose_context" ? { loseContext: gl.loseContext } : null,
        getShaderParameter: () => gl.shaderOk,
        getProgramParameter: () => gl.programOk,
        getShaderInfoLog: () => gl.infoLog,
        getProgramInfoLog: () => gl.infoLog,
        getUniformLocation: (_program: unknown, name: string) => ({ name }),
        uniform1f: setUniform,
        uniform2f: setUniform,
        uniform3f: setUniform,
    } as FakeGL;
    Object.assign(gl, overrides);

    // Anything not listed above: ALL_CAPS names are constants, the rest are no-op methods.
    const proxy = new Proxy(gl, {
        get(target, key) {
            if (key in target || typeof key !== "string" || key === "then") {
                return Reflect.get(target, key);
            }
            return /^[A-Z0-9_]+$/.test(key) ? 1 : () => {};
        },
    });
    return { gl: proxy, loss };
}

/**
 * Makes every canvas return the same fake for "webgl2" (null for other context types).
 * Call again for a fresh fake; undo with `vi.restoreAllMocks()`.
 *
 * A release is per canvas, as in a browser: once the support probe releases its throwaway
 * canvas, the next canvas still gets a live context.
 */
export function installWebGLStub(overrides: Partial<FakeGL> = {}): FakeGL {
    const { gl, loss } = createFakeGL(overrides);
    const views = new WeakMap<HTMLCanvasElement, FakeGL>();

    // Each canvas sees the shared fake, with its own lost state.
    const viewFor = (canvas: HTMLCanvasElement): FakeGL => {
        const extension = {
            loseContext: () => {
                loss.releasing = canvas;
                try {
                    gl.loseContext();
                } finally {
                    loss.releasing = null;
                }
            },
        };
        return new Proxy(gl, {
            get(target, key) {
                if (key === "isContextLost") return () => loss.isLost(canvas);
                if (key === "getExtension") {
                    return (name: string) => (name === "WEBGL_lose_context" ? extension : null);
                }
                return Reflect.get(target, key);
            },
        });
    };

    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (
        this: HTMLCanvasElement,
        type: string,
    ) {
        if (type !== "webgl2") return null;
        loss.current = this;
        let view = views.get(this);
        if (!view) {
            view = viewFor(this);
            views.set(this, view);
        }
        return view;
    } as never);
    return gl;
}

type RGB255 = readonly [number, number, number];

/**
 * Adds a 2D context, which jsdom lacks, to the canvas stub above; call it after
 * `installWebGLStub`. `fillStyle` accepts the colors in `table` and any hex value and, as
 * in a browser, ignores anything else. Returns how many 2D contexts were created.
 */
export function installCanvas2DStub(table: Record<string, RGB255> = {}): { created: number } {
    const counter = { created: 0 };
    const getContext = vi.mocked(HTMLCanvasElement.prototype.getContext);
    const webgl = getContext.getMockImplementation();
    getContext.mockImplementation(function (this: HTMLCanvasElement, type: string) {
        if (type !== "2d") return webgl?.call(this, type as "webgl2") ?? null;
        counter.created++;
        return fake2D(table);
    } as never);
    return counter;
}

function hexChannels(hex: string): RGB255 | null {
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null;
    const digits = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&").slice(1) : hex.slice(1);
    const value = parseInt(digits, 16);
    return [value >> 16, (value >> 8) & 255, value & 255];
}

function fake2D(table: Record<string, RGB255>) {
    let style = "#000000";
    let pixel = [0, 0, 0, 0];
    const parse = (value: string) => table[value] ?? hexChannels(value);
    return {
        get fillStyle() {
            return style;
        },
        set fillStyle(value: string) {
            if (parse(value)) style = value;
        },
        clearRect: () => {
            pixel = [0, 0, 0, 0];
        },
        fillRect: () => {
            pixel = [...parse(style)!, 255];
        },
        getImageData: () => ({ data: Uint8ClampedArray.from(pixel) }),
    };
}

/**
 * jsdom keeps `var()` as written in a custom property's computed value; a browser substitutes
 * it. This makes `getComputedStyle` substitute plain `var(--name)` references like a browser.
 */
export function substituteCssVariables(): void {
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
        const style = real(element);
        const read = (name: string): string =>
            style
                .getPropertyValue(name)
                .trim()
                .replace(/var\((--[\w-]+)\)/g, (_, variable: string) => read(variable));
        return { getPropertyValue: read } as CSSStyleDeclaration;
    });
}
