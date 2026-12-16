import { StrictMode } from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import gsap from "gsap";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { useTransitionKit, type TransitionState } from "../../runtime/context";
import { TransitionRoot } from "../../runtime/TransitionRoot";
import type { TransitionTimelines } from "../../runtime/types";
import { fragmentFor, VERTEX } from "../../webgl/glsl";
import { defineShaderTransition, type ShaderOptions } from "../../webgl/shaderTransition";
import { isWebGL2Supported } from "../../webgl/stage";
import { createFakeAdapter } from "../fixtures";
import { reducedMotion } from "../setup";
import { installWebGLStub, type FakeGL } from "../webglStub";

const SHAPE = "float shape(vec2 uv, float q, float layer) { return q - 0.5; }";

const fixture = defineShaderTransition({
    name: "fixture",
    defaults: {
        colors: ["#ff0000", "#0000ff"],
        fill: "color",
        image: "",
        duration: 1,
        layerDelay: 0.3,
        softness: 1,
    },
    shape: SHAPE,
});

const WIDTH = 1280;
const HEIGHT = 720;

let gl: FakeGL;

beforeEach(() => {
    // The probe caches its answer, but it also calls loseContext on the shared fake.
    // Run it now, then hand every test a fresh, live fake.
    installWebGLStub();
    isWebGL2Supported();
    gl = installWebGLStub();
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

function mount({
    options = {},
    origin = { x: WIDTH / 2, y: HEIGHT / 2 },
    direction = "forward",
}: {
    options?: ShaderOptions;
    origin?: { x: number; y: number };
    direction?: "forward" | "back";
} = {}) {
    const resolved = { ...fixture.defaults, ...options };
    const utils = render(
        <div style={{ position: "relative", width: WIDTH, height: HEIGHT }}>
            <fixture.View options={resolved} width={WIDTH} height={HEIGHT} />
        </div>,
    );
    const root = utils.container.firstElementChild as HTMLElement;

    let timelines!: TransitionTimelines;
    const ctx = gsap.context(() => {
        timelines = fixture.build({ root, width: WIDTH, height: HEIGHT, origin, direction }, resolved);
    }, root);

    return { ...utils, root, timelines, ctx };
}

/** Captures every `new Image()` so tests can fire its load/error handlers. */
function stubImage(size = { width: 1600, height: 900 }) {
    const images: Array<{
        crossOrigin: string | null;
        src: string;
        naturalWidth: number;
        naturalHeight: number;
        onload: (() => void) | null;
        onerror: (() => void) | null;
    }> = [];
    class FakeImage {
        crossOrigin: string | null = null;
        src = "";
        naturalWidth = size.width;
        naturalHeight = size.height;
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        constructor() {
            images.push(this);
        }
    }
    vi.stubGlobal("Image", FakeImage);
    return images;
}

const flushMicrotasks = () => new Promise<void>((resolve) => queueMicrotask(resolve));

test("renders an aria-hidden canvas at drawing size that fills the overlay", () => {
    const { root } = mount();
    const canvas = root.querySelector("canvas[data-tmk-shader]") as HTMLCanvasElement;

    expect(canvas.getAttribute("aria-hidden")).toBe("true");
    expect(canvas.width).toBe(WIDTH);
    expect(canvas.height).toBe(HEIGHT);
    expect(canvas.style.position).toBe("absolute");
    expect(canvas.style.width).toBe("100%");
    expect(canvas.style.height).toBe("100%");
});

test("returns paused timelines; each half lasts duration; cover has 'covered'", () => {
    const { timelines } = mount();

    expect(timelines.cover.paused()).toBe(true);
    expect(timelines.reveal.paused()).toBe(true);
    expect(timelines.cover.duration()).toBeCloseTo(1);
    expect(timelines.reveal.duration()).toBeCloseTo(1);
    expect(timelines.cover.labels.covered).toBeTypeOf("number");
});

test("build sets the constant uniforms once, without drawing", () => {
    mount();

    expect(gl.uniforms.get("uRes")).toEqual([WIDTH, HEIGHT]);
    expect(gl.uniforms.get("uColorA")).toEqual([1, 0, 0]);
    expect(gl.uniforms.get("uColorB")).toEqual([0, 0, 1]);
    expect(gl.uniforms.get("uLag")).toEqual([0.3]);
    expect(gl.uniforms.get("uSoft")).toEqual([1]);
    expect(gl.uniforms.get("uFill")).toEqual([0]);
    expect(gl.uniforms.get("uImageScale")).toEqual([1, 1]);
    expect(gl.uniforms.get("uShadow")).toEqual([0]);
    expect(gl.draws).toBe(0);
});

test("layerDelay and softness are clamped to their ranges", () => {
    mount({ options: { layerDelay: 2, softness: -1 } });

    expect(gl.uniforms.get("uLag")).toEqual([0.6]);
    expect(gl.uniforms.get("uSoft")).toEqual([0]);
});

test("cover.progress(1) draws with uProgress 1 and uPhase 0", () => {
    const { timelines } = mount();

    timelines.cover.progress(1);

    expect(gl.draws).toBeGreaterThan(0);
    expect(gl.uniforms.get("uProgress")).toEqual([1]);
    expect(gl.uniforms.get("uPhase")).toEqual([0]);
    expect(gl.uniforms.get("uTime")?.[0]).toBeCloseTo(1);
});

test("reveal draws with uPhase 1", () => {
    const { timelines } = mount();

    timelines.cover.progress(1);
    const before = gl.draws;
    timelines.reveal.progress(0.5);

    expect(gl.draws).toBeGreaterThan(before);
    expect(gl.uniforms.get("uPhase")).toEqual([1]);
    expect(gl.uniforms.get("uProgress")?.[0]).toBeGreaterThan(0);
    // Time keeps running from where the cover ended.
    expect(gl.uniforms.get("uTime")?.[0]).toBeCloseTo(1.5);
});

test("origin is normalized and back flips uDirection", () => {
    mount({ origin: { x: 320, y: 180 }, direction: "back" });

    expect(gl.uniforms.get("uOrigin")).toEqual([0.25, 0.25]);
    expect(gl.uniforms.get("uDirection")).toEqual([-1]);
});

test("forward gives uDirection 1", () => {
    mount();

    expect(gl.uniforms.get("uDirection")).toEqual([1]);
});

test("shadow from the config reaches uShadow", () => {
    const shadowed = defineShaderTransition({ ...fixtureConfig(), shadow: 0.4 });
    const { container } = render(
        <shadowed.View options={shadowed.defaults} width={WIDTH} height={HEIGHT} />,
    );
    shadowed.build(
        {
            root: container,
            width: WIDTH,
            height: HEIGHT,
            origin: { x: 0, y: 0 },
            direction: "forward",
        },
        shadowed.defaults,
    );

    expect(gl.uniforms.get("uShadow")).toEqual([0.4]);
});

test("build throws a clear error when the canvas is missing", () => {
    const root = document.createElement("div");

    expect(() =>
        fixture.build(
            { root, width: WIDTH, height: HEIGHT, origin: { x: 0, y: 0 }, direction: "forward" },
            fixture.defaults,
        ),
    ).toThrow("canvas");
});

test("unmounting mid-cover releases the GL context", async () => {
    const { timelines, unmount } = mount();

    timelines.cover.progress(0.4);
    unmount();
    await flushMicrotasks();

    expect(gl.loseContext).toHaveBeenCalledTimes(1);
});

test("a second build on the same canvas reuses the live stage", () => {
    const { root, timelines } = mount({ origin: { x: 320, y: 180 } });
    timelines.cover.progress(0.2);
    gl.uniforms.clear();
    const createProgram = vi.fn();
    gl.createProgram = createProgram;

    const again = fixture.build(
        { root, width: WIDTH, height: HEIGHT, origin: { x: 640, y: 360 }, direction: "forward" },
        fixture.defaults,
    );
    again.cover.progress(1);

    expect(createProgram).not.toHaveBeenCalled();
    expect(gl.loseContext).not.toHaveBeenCalled();
    // Constant uniforms are applied again for the new build.
    expect(gl.uniforms.get("uOrigin")).toEqual([0.5, 0.5]);
    expect(gl.uniforms.get("uProgress")).toEqual([1]);
});

test("StrictMode remount keeps the context alive and drawing, then releases it at idle", async () => {
    const adapter = createFakeAdapter();
    const states: TransitionState[] = [];
    const build = vi.spyOn(fixture, "build");
    const getContext = vi.mocked(HTMLCanvasElement.prototype.getContext);
    getContext.mockClear();
    function Trigger() {
        const { navigate } = useTransitionKit();
        return (
            <button type="button" onClick={() => navigate("/about")}>
                go
            </button>
        );
    }

    render(
        <StrictMode>
            <TransitionRoot
                adapter={adapter}
                transition={fixture}
                options={{ duration: 0.05 }}
                onStateChange={(state) => states.push(state)}
            >
                <main>content</main>
                <Trigger />
            </TransitionRoot>
        </StrictMode>,
    );

    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));
    await flushMicrotasks();

    // StrictMode ran build twice on one canvas, which got a single context.
    expect(build.mock.calls.length).toBeGreaterThanOrEqual(2);
    expect(getContext).toHaveBeenCalledTimes(1);
    expect(gl.loseContext).not.toHaveBeenCalled();
    expect(gl.contextLost).toBe(false);
    expect(gl.draws).toBeGreaterThan(0);
    expect(gl.uniforms.get("uProgress")).toEqual([1]);

    const drawsWhileCovered = gl.draws;
    act(() => adapter.ready());
    await waitFor(() => expect(states.at(-1)).toBe("idle"));
    await flushMicrotasks();

    expect(gl.draws).toBeGreaterThan(drawsWhileCovered);
    expect(document.querySelector("canvas")).toBeNull();
    // React flushes the unmount's passive effects after the commit that removed the canvas.
    await waitFor(() => expect(gl.loseContext).toHaveBeenCalledTimes(1));
});

test("photo fill: anonymous CORS image, uFill becomes 1 on load", () => {
    const images = stubImage();
    mount({ options: { fill: "image", image: "/photo.jpg" } });

    expect(images).toHaveLength(1);
    expect(images[0].crossOrigin).toBe("anonymous");
    expect(images[0].src).toBe("/photo.jpg");
    expect(gl.uniforms.get("uFill")).toEqual([0]);

    images[0].onload?.();

    expect(gl.uniforms.get("uFill")).toEqual([1]);
    expect(gl.uniforms.has("uImageScale")).toBe(true);
});

test("photo that fails to load keeps color fill and the transition still completes", () => {
    const images = stubImage();
    const { timelines } = mount({ options: { fill: "image", image: "/missing.jpg" } });

    expect(() => {
        images[0].onerror?.();
        timelines.cover.progress(1);
        timelines.reveal.progress(1);
    }).not.toThrow();
    expect(gl.uniforms.get("uFill")).toEqual([0]);
});

test("photo larger than MAX_TEXTURE_SIZE keeps color fill", () => {
    const images = stubImage({ width: 8192, height: 4096 });
    mount({ options: { fill: "image", image: "/huge.jpg" } });

    images[0].onload?.();

    expect(gl.uniforms.get("uFill")).toEqual([0]);
});

test("photo that loads after unmount is ignored", async () => {
    const images = stubImage();
    const { unmount } = mount({ options: { fill: "image", image: "/slow.jpg" } });
    const texImage2D = vi.fn();
    gl.texImage2D = texImage2D;

    unmount();
    await flushMicrotasks();
    images[0].onload?.();

    expect(texImage2D).not.toHaveBeenCalled();
    expect(gl.uniforms.get("uFill")).toEqual([0]);
});

test("color fill never creates an Image", () => {
    const images = stubImage();
    mount({ options: { fill: "color", image: "/photo.jpg" } });
    mount({ options: { fill: "image", image: "" } });

    expect(images).toHaveLength(0);
});

test("coverColor returns colors[1]", () => {
    expect(fixture.coverColor?.({ ...fixture.defaults, colors: ["#111111", "#222222"] })).toBe(
        "#222222",
    );
});

test("supported is the cached WebGL2 probe", () => {
    expect(fixture.supported).toBe(isWebGL2Supported);
    expect(fixture.supported?.()).toBe(true);
});

test("fragmentFor embeds the shape and a main", () => {
    const source = fragmentFor(SHAPE);

    expect(source.startsWith("#version 300 es")).toBe(true);
    expect(source).toContain(SHAPE);
    expect(source).toContain("void main()");
    expect(source.indexOf(SHAPE)).toBeLessThan(source.indexOf("void main()"));
    for (const uniform of [
        "uRes",
        "uProgress",
        "uPhase",
        "uTime",
        "uOrigin",
        "uDirection",
        "uColorA",
        "uColorB",
        "uLag",
        "uSoft",
        "uFill",
        "uImage",
        "uImageScale",
        "uShadow",
    ]) {
        expect(source).toMatch(new RegExp(`uniform \\w+ ${uniform};`));
    }
    for (const fn of ["float hash(", "float noise(", "float fbm("]) {
        expect(source).toContain(fn);
    }
    expect(VERTEX.startsWith("#version 300 es")).toBe(true);
});

test("reduced motion: TransitionRoot fades with colors[1]", async () => {
    reducedMotion.matches = true;
    const adapter = createFakeAdapter();
    function Trigger() {
        const { navigate } = useTransitionKit();
        return (
            <button type="button" onClick={() => navigate("/about")}>
                go
            </button>
        );
    }

    render(
        <TransitionRoot adapter={adapter} transition={fixture}>
            <Trigger />
        </TransitionRoot>,
    );
    await userEvent.click(screen.getByText("go"));

    const fade = document.querySelector<HTMLElement>("[data-tmk-fade]");
    expect(fade?.style.background).toBe("rgb(0, 0, 255)");
    expect(document.querySelector("canvas")).toBeNull();
});

function fixtureConfig() {
    return {
        name: "fixture",
        defaults: fixture.defaults,
        shape: SHAPE,
    };
}
