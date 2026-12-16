import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { createShaderStage, drawingSize, hexToRgb, MAX_PIXELS } from "../../webgl/stage";
import { installWebGLStub } from "../webglStub";

const FRAG = "fragment source";
const VERT = "vertex source";

function canvas(width = 300, height = 150): HTMLCanvasElement {
    const element = document.createElement("canvas");
    element.width = width;
    element.height = height;
    return element;
}

function photo(width: number, height: number): HTMLImageElement {
    return { naturalWidth: width, naturalHeight: height } as HTMLImageElement;
}

beforeEach(() => {
    installWebGLStub();
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("createShaderStage", () => {
    test("draw issues one draw call", () => {
        const gl = installWebGLStub();
        createShaderStage(canvas(), FRAG, VERT).draw();
        expect(gl.draws).toBe(1);
    });

    test("setUniforms records floats by name", () => {
        const gl = installWebGLStub();
        createShaderStage(canvas(), FRAG, VERT).setUniforms({
            uProgress: 0.5,
            uOrigin: [0.25, 0.75],
            uColorA: [1, 0, 0.5],
        });
        expect(gl.uniforms.get("uProgress")).toEqual([0.5]);
        expect(gl.uniforms.get("uOrigin")).toEqual([0.25, 0.75]);
        expect(gl.uniforms.get("uColorA")).toEqual([1, 0, 0.5]);
    });

    test("setUniforms ignores unknown names", () => {
        const gl = installWebGLStub({ getUniformLocation: () => null });
        const stage = createShaderStage(canvas(), FRAG, VERT);
        expect(() => stage.setUniforms({ uNope: 1 })).not.toThrow();
        expect(gl.uniforms.size).toBe(0);
    });

    test.each([
        ["wider than the image", 200, 100, [1, 0.5]],
        ["taller than the image", 100, 200, [0.5, 1]],
    ])("setImage crops for a centered cover fit: canvas %s", (_, width, height, scale) => {
        const gl = installWebGLStub();
        createShaderStage(canvas(width, height), FRAG, VERT).setImage(photo(400, 400));
        expect(gl.uniforms.get("uImageScale")).toEqual(scale);
    });

    test("setImage returns true after a successful upload", () => {
        installWebGLStub();
        expect(createShaderStage(canvas(), FRAG, VERT).setImage(photo(400, 400))).toBe(true);
    });

    test("setImage refuses a photo larger than MAX_TEXTURE_SIZE", () => {
        const gl = installWebGLStub({ maxTextureSize: 2048 });
        const texImage2D = vi.fn();
        gl.texImage2D = texImage2D;
        const stage = createShaderStage(canvas(), FRAG, VERT);
        expect(stage.setImage(photo(4096, 1024))).toBe(false);
        expect(texImage2D).not.toHaveBeenCalled();
        expect(gl.uniforms.has("uImageScale")).toBe(false);
    });

    test("setImage returns false when the upload throws", () => {
        const gl = installWebGLStub({
            texImage2D: () => {
                throw new DOMException("tainted", "SecurityError");
            },
        });
        const stage = createShaderStage(canvas(), FRAG, VERT);
        expect(stage.setImage(photo(400, 400))).toBe(false);
        expect(gl.uniforms.has("uImageScale")).toBe(false);
    });

    test("setImage returns false when GL reports an upload error", () => {
        const gl = installWebGLStub({ texImage2D: () => (gl.glError = 0x0505) });
        const stage = createShaderStage(canvas(), FRAG, VERT);
        expect(stage.setImage(photo(400, 400))).toBe(false);
    });

    test("setImage returns false for an image without a size", () => {
        installWebGLStub();
        expect(createShaderStage(canvas(), FRAG, VERT).setImage(photo(0, 0))).toBe(false);
    });

    test("setImage returns false after dispose", () => {
        installWebGLStub({ loseContext: vi.fn() });
        const stage = createShaderStage(canvas(), FRAG, VERT);
        stage.dispose();
        expect(stage.setImage(photo(400, 400))).toBe(false);
    });

    test("throws when the context is already lost", () => {
        const gl = installWebGLStub();
        gl.contextLost = true;
        expect(() => createShaderStage(canvas(), FRAG, VERT)).toThrow("context is lost");
    });

    test("throws when WebGL2 is unavailable", () => {
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
        expect(() => createShaderStage(canvas(), FRAG, VERT)).toThrow("WebGL2 is unavailable");
    });

    test("throws with the compile log when a shader fails", () => {
        const gl = installWebGLStub({ shaderOk: false, infoLog: "ERROR: 0:3 bad" });
        expect(() => createShaderStage(canvas(), FRAG, VERT)).toThrow("ERROR: 0:3 bad");
        expect(gl.loseContext).toHaveBeenCalledTimes(1);
    });

    test("throws with the link log when the program fails", () => {
        const gl = installWebGLStub({ programOk: false, infoLog: "varyings do not match" });
        expect(() => createShaderStage(canvas(), FRAG, VERT)).toThrow("varyings do not match");
        expect(gl.loseContext).toHaveBeenCalledTimes(1);
    });

    test("draw is a no-op when the context is lost", () => {
        const gl = installWebGLStub();
        const stage = createShaderStage(canvas(), FRAG, VERT);
        gl.contextLost = true;
        expect(() => stage.draw()).not.toThrow();
        expect(gl.draws).toBe(0);
    });

    test("draw is a no-op after dispose", () => {
        // A loseContext that leaves the context alive isolates the disposed check.
        const gl = installWebGLStub({ loseContext: vi.fn() });
        const stage = createShaderStage(canvas(), FRAG, VERT);
        stage.dispose();
        stage.draw();
        expect(gl.draws).toBe(0);
    });

    test("dispose releases the context once", () => {
        const gl = installWebGLStub();
        const stage = createShaderStage(canvas(), FRAG, VERT);
        stage.dispose();
        stage.dispose();
        expect(gl.loseContext).toHaveBeenCalledTimes(1);
        expect(gl.contextLost).toBe(true);
    });
});

describe("drawingSize", () => {
    test("keeps CSS size at dpr 1", () => {
        expect(drawingSize(1280, 720, 1)).toEqual({ width: 1280, height: 720 });
    });

    test("caps dpr at 2", () => {
        expect(drawingSize(400, 300, 3)).toEqual({ width: 800, height: 600 });
    });

    test("caps pixels at MAX_PIXELS, keeping aspect", () => {
        const { width, height } = drawingSize(1920, 1080, 3);
        expect(width * height).toBeLessThanOrEqual(MAX_PIXELS);
        expect(width / height).toBeCloseTo(1920 / 1080, 2);
    });

    test("never returns a zero dimension", () => {
        expect(drawingSize(0, 0, 1)).toEqual({ width: 1, height: 1 });
    });
});

test("hexToRgb reads short and long hex", () => {
    expect(hexToRgb("#fff")).toEqual([1, 1, 1]);
    expect(hexToRgb("#22D3EE")).toEqual([0x22 / 255, 0xd3 / 255, 0xee / 255]);
});
