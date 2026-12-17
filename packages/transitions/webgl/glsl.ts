/**
 * Shared GLSL for shader transitions (GLSL ES 3.00).
 *
 * An effect only writes `float shape(vec2 uv, float q, float layer)`:
 * - `uv` is in [0, 1], y down. Multiply `uv.x` by `uRes.x / uRes.y` for round shapes.
 * - `q` is this layer's progress, 0..1. `layer` is 0.0 (first layer) or 1.0 (top layer).
 * - Return > 0 inside the covered region. It must be < 0 everywhere at q = 0
 *   and > 0 everywhere at q = 1.
 * The shape may use every uniform below, `PI`, `hash`, `noise` and `fbm`.
 * The composition handles both phases: the reveal plays the same shape in reverse.
 */

/** One triangle larger than the screen; its corners come from gl_VertexID, so no buffers. */
export const VERTEX = `#version 300 es
void main() {
    vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
    gl_Position = vec4(corner, 0.0, 1.0);
}
`;

const PRELUDE = `#version 300 es
precision highp float;

uniform vec2 uRes;          // drawing size in pixels
uniform float uProgress;    // eased progress of the current half, 0..1
uniform float uPhase;       // 0 while covering, 1 while revealing
uniform float uTime;        // seconds since the cover started
uniform vec2 uOrigin;       // click position, 0..1, y down
uniform float uDirection;   // 1 forward, -1 browser back
uniform vec3 uColorA;       // first layer
uniform vec3 uColorB;       // top layer, the one that covers the page
uniform float uLag;         // delay of the trailing layer, share of the half (0..0.6)
uniform float uSoft;        // extra edge blur while moving (0..2)
uniform float uFill;        // 1 when uImage holds the photo
uniform sampler2D uImage;
uniform vec2 uImageScale;   // centered cover fit of the photo
uniform float uShadow;      // strength of the shadow outside the top layer's edge, 0 = none

out vec4 outColor;

const float PI = 3.14159265;

// Pseudo-random value in [0, 1) per point. No sin(), so it matches across GPUs.
// "Hash without Sine" by David Hoskins (https://www.shadertoy.com/view/4djSRW), MIT licence.
float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}

// Value noise in [0, 1]: smoothly blended random values on an integer grid.
float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    vec2 blend = f * f * (3.0 - 2.0 * f);
    float a = hash(cell);
    float b = hash(cell + vec2(1.0, 0.0));
    float c = hash(cell + vec2(0.0, 1.0));
    float d = hash(cell + vec2(1.0, 1.0));
    return mix(mix(a, b, blend.x), mix(c, d, blend.x), blend.y);
}

// Five octaves of noise, each twice as fine and half as strong. Result in [0, 1].
float fbm(vec2 p) {
    const mat2 turn = mat2(0.8, 0.6, -0.6, 0.8); // rotates octaves so grid lines do not align
    float sum = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
        sum += amplitude * noise(p);
        p = turn * p * 2.0 + vec2(13.7, 7.3);
        amplitude *= 0.5;
    }
    return sum / 0.96875; // sum of the five amplitudes
}

// ---- effect ----
`;

const COMPOSE = `
// ---- composition ----

const float SHADOW_PX = 20.0;

// Share of a layer that covers this pixel. ds is fwidth(s): the change of s per pixel.
float coverage(float s, float ds, float q) {
    // Antialiasing (about 1.5 px) plus a blur that only exists while the layer moves.
    float w = max(ds * 0.75 + uSoft * 0.01 * sin(PI * q), 1e-5);
    // Exact end states, whatever the shape's margins: as the phase began, then as it ends.
    if (q <= 0.0) return uPhase;
    if (q >= 1.0) return 1.0 - uPhase;
    return smoothstep(-w, w, s);
}

// Darkening just outside the top layer's edge, fading over SHADOW_PX, only while it moves.
float edgeShadow(float s, float ds, float q) {
    float outside = -s / max(ds, 1e-6); // distance from the edge in pixels
    float band = 1.0 - smoothstep(0.0, SHADOW_PX, outside);
    float moving = q > 0.0 && q < 1.0 ? max(sin(PI * q), 0.0) : 0.0;
    return clamp(uShadow * band * moving, 0.0, 1.0);
}

// The effect's shape for one layer. While revealing, the shape's inside is the hole, so flip the sign.
float layerShape(vec2 uv, float q, float layer) {
    float s = shape(uv, q, layer);
    return uPhase < 0.5 ? s : -s;
}

void main() {
    vec2 uv = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);

    // The first layer leads while covering; the top layer leads while revealing.
    float lead = clamp(uProgress / (1.0 - uLag), 0.0, 1.0);
    float trail = clamp((uProgress - uLag) / (1.0 - uLag), 0.0, 1.0);
    float qa = uPhase < 0.5 ? lead : trail;
    float qb = uPhase < 0.5 ? trail : lead;

    // A layer at either end covers all or nothing (see coverage), so its shape is skipped.
    // qa and qb depend only on uniforms: every pixel takes the same branch, so fwidth stays defined.
    float ca = coverage(0.0, 0.0, qa);
    if (qa > 0.0 && qa < 1.0) {
        float sa = layerShape(uv, qa, 0.0);
        ca = coverage(sa, fwidth(sa), qa);
    }

    float cb = coverage(0.0, 0.0, qb);
    float shade = 0.0; // the top layer's shadow, which only exists while it moves
    if (qb > 0.0 && qb < 1.0) {
        float sb = layerShape(uv, qb, 1.0);
        float dsb = fwidth(sb);
        cb = coverage(sb, dsb, qb);
        if (uShadow > 0.0) shade = edgeShadow(sb, dsb, qb);
    }

    vec3 top = uFill > 0.5 ? texture(uImage, (uv - 0.5) * uImageScale + 0.5).rgb : uColorB;

    // Layer A, with the shadow laid over it as translucent black (also where A is absent).
    vec3 below = uColorA * ca * (1.0 - shade);
    float belowAlpha = ca + shade * (1.0 - ca);

    // Premultiplied alpha: the top layer over everything below it.
    outColor = vec4(below * (1.0 - cb) + top * cb, belowAlpha * (1.0 - cb) + cb);
}
`;

/** Full fragment shader: uniforms and noise, the effect's `shape`, then the composition. */
export function fragmentFor(shape: string): string {
    return PRELUDE + shape + COMPOSE;
}
