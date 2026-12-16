/**
 * WebGL2 plumbing for shader transitions: one canvas, one program, one full-screen triangle.
 * Nothing here schedules frames; the caller decides when to draw.
 */

export const MAX_DPR = 2;
export const MAX_PIXELS = 2_100_000;

export type Uniform = number | readonly [number, number] | readonly [number, number, number];

export type ShaderStage = {
    /** Float uniforms by name (1f/2f/3f by length); unknown names are ignored. */
    setUniforms(values: Record<string, Uniform>): void;
    /**
     * Uploads to texture unit 0 (`uImage`) and sets `uImageScale` for a centered cover fit.
     * False when nothing usable was uploaded (too large, upload error, lost context): keep color fill.
     */
    setImage(image: HTMLImageElement): boolean;
    /** Draws one frame; no-op when the context is lost or the stage is disposed. */
    draw(): void;
    /** Idempotent: deletes GL objects and calls WEBGL_lose_context.loseContext() once. */
    dispose(): void;
};

/** Browsers allow only a few live contexts, so free them without waiting for garbage collection. */
function releaseContext(gl: WebGL2RenderingContext): void {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
    // Null only on a lost context, where the status check below fails anyway.
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(`[TransMotionKit] Shader compile failed: ${gl.getShaderInfoLog(shader)}`);
    }
    return shader;
}

function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram {
    const shaders = [
        compileShader(gl, gl.VERTEX_SHADER, vertex),
        compileShader(gl, gl.FRAGMENT_SHADER, fragment),
    ];
    const program = gl.createProgram();
    for (const shader of shaders) gl.attachShader(program, shader);
    gl.linkProgram(program);
    // Flags them for deletion together with the program.
    for (const shader of shaders) gl.deleteShader(shader);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(`[TransMotionKit] Shader link failed: ${gl.getProgramInfoLog(program)}`);
    }
    return program;
}

export function createShaderStage(
    canvas: HTMLCanvasElement,
    fragment: string,
    vertex: string,
): ShaderStage {
    const gl = canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
    });
    if (!gl) throw new Error("[TransMotionKit] WebGL2 is unavailable");
    // A canvas keeps its context for life, so a lost one would only ever draw nothing.
    if (gl.isContextLost()) throw new Error("[TransMotionKit] The WebGL2 context is lost");

    let program: WebGLProgram;
    try {
        program = createProgram(gl, vertex, fragment);
    } catch (error) {
        releaseContext(gl);
        throw error;
    }

    // No buffers: the vertex shader derives the triangle's corners from gl_VertexID.
    const vertexArray = gl.createVertexArray();
    const texture = gl.createTexture();
    gl.bindVertexArray(vertexArray);
    gl.useProgram(program);

    let disposed = false;

    function setUniforms(values: Record<string, Uniform>): void {
        if (disposed) return;
        for (const [name, value] of Object.entries(values)) {
            const location = gl!.getUniformLocation(program, name);
            if (!location) continue;
            if (typeof value === "number") gl!.uniform1f(location, value);
            else if (value.length === 2) gl!.uniform2f(location, ...value);
            else gl!.uniform3f(location, ...value);
        }
    }

    return {
        setUniforms,

        setImage(image) {
            if (disposed || gl.isContextLost()) return false;
            const { naturalWidth, naturalHeight } = image;
            const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
            if (!naturalWidth || !naturalHeight) return false;
            if (naturalWidth > maxSize || naturalHeight > maxSize) return false;

            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.getError(); // Clear any earlier error so the check below is about this upload.
            try {
                // No flip: the image's top row lands at v = 0, matching y-down shader coordinates.
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
            } catch {
                return false; // e.g. SecurityError for an image without CORS.
            }
            if (gl.getError() !== gl.NO_ERROR) return false;
            // The default minification filter needs mipmaps, which we do not generate.
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

            // Canvas aspect over image aspect; the longer side of the image is cropped.
            const ratio = (canvas.width * naturalHeight) / (canvas.height * naturalWidth);
            setUniforms({ uImageScale: [Math.min(1, ratio), Math.min(1, 1 / ratio)] });
            return true;
        },

        draw() {
            if (disposed || gl.isContextLost()) return;
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        },

        dispose() {
            if (disposed) return;
            disposed = true;
            gl.deleteTexture(texture);
            gl.deleteVertexArray(vertexArray);
            gl.deleteProgram(program);
            releaseContext(gl);
        },
    };
}

/** Canvas resolution for a CSS size: device pixels, limited to MAX_DPR and MAX_PIXELS. */
export function drawingSize(
    width: number,
    height: number,
    dpr: number,
): { width: number; height: number } {
    const ratio = Math.min(dpr, MAX_DPR);
    const pixels = width * height * ratio * ratio;
    const scale = pixels > MAX_PIXELS ? ratio * Math.sqrt(MAX_PIXELS / pixels) : ratio;
    return {
        width: Math.max(1, Math.floor(width * scale)),
        height: Math.max(1, Math.floor(height * scale)),
    };
}

let webgl2Supported: boolean | undefined;

function probeWebGL2(): boolean {
    try {
        const gl = document.createElement("canvas").getContext("webgl2");
        if (!gl) return false;
        releaseContext(gl);
        return true;
    } catch {
        return false;
    }
}

export function isWebGL2Supported(): boolean {
    webgl2Supported ??= probeWebGL2();
    return webgl2Supported;
}

/** `#rgb` or `#rrggbb` to channels in 0..1. */
export function hexToRgb(hex: string): [number, number, number] {
    let digits = hex.replace("#", "");
    if (digits.length === 3) digits = digits.replace(/./g, "$&$&");
    const value = parseInt(digits, 16);
    return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}
