import { vi, type Mock } from "vitest";

/** A stand-in for WebGL2RenderingContext, which jsdom lacks. */
export type FakeGL = {
    draws: number;
    /** Last value set per uniform name. */
    uniforms: Map<string, number[]>;
    loseContext: Mock;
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

function createFakeGL(overrides: Partial<FakeGL>): FakeGL {
    const setUniform = (location: { name: string }, ...values: number[]) => {
        gl.uniforms.set(location.name, values);
    };
    const gl: FakeGL = {
        draws: 0,
        uniforms: new Map(),
        loseContext: vi.fn(() => {
            gl.contextLost = true;
        }),
        contextLost: false,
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
    };
    Object.assign(gl, overrides);

    // Anything not listed above: ALL_CAPS names are constants, the rest are no-op methods.
    return new Proxy(gl, {
        get(target, key) {
            if (key in target || typeof key !== "string" || key === "then") {
                return Reflect.get(target, key);
            }
            return /^[A-Z0-9_]+$/.test(key) ? 1 : () => {};
        },
    });
}

/**
 * Makes every canvas return the same fake for "webgl2" (null for other context types).
 * Call again for a fresh fake; undo with `vi.restoreAllMocks()`.
 */
export function installWebGLStub(overrides: Partial<FakeGL> = {}): FakeGL {
    const gl = createFakeGL(overrides);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(((type: string) =>
        type === "webgl2" ? gl : null) as never);
    return gl;
}
