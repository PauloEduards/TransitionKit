import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { installWebGLStub } from "../webglStub";

// The result is cached per module, so every test imports a fresh copy.
async function freshProbe(): Promise<() => boolean> {
    return (await import("../../webgl/stage")).isWebGL2Supported;
}

beforeEach(() => {
    vi.resetModules();
});

afterEach(() => {
    vi.restoreAllMocks();
});

test("is true with WebGL2 and releases the probe context", async () => {
    const gl = installWebGLStub();
    const isWebGL2Supported = await freshProbe();
    expect(isWebGL2Supported()).toBe(true);
    expect(gl.loseContext).toHaveBeenCalledTimes(1);
});

test("is false when getContext returns null", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const isWebGL2Supported = await freshProbe();
    expect(isWebGL2Supported()).toBe(false);
});

test("is false, without throwing, when getContext throws", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => {
        throw new Error("blocked");
    });
    const isWebGL2Supported = await freshProbe();
    expect(isWebGL2Supported()).toBe(false);
});

test("probes only once", async () => {
    installWebGLStub();
    const getContext = vi.mocked(HTMLCanvasElement.prototype.getContext);
    getContext.mockClear();
    const isWebGL2Supported = await freshProbe();
    isWebGL2Supported();
    isWebGL2Supported();
    expect(getContext).toHaveBeenCalledTimes(1);
});

test("the probe's released context does not leave later canvases lost", async () => {
    const gl = installWebGLStub();
    const isWebGL2Supported = await freshProbe();
    isWebGL2Supported();
    const { createShaderStage } = await import("../../webgl/stage");

    expect(() => createShaderStage(document.createElement("canvas"), "f", "v")).not.toThrow();
    expect(gl.contextLost).toBe(false);
});
