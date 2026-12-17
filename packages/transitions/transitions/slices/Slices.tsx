"use client";

import { defineShaderTransition, type ShaderOptions } from "../../webgl/shaderTransition";

export type SlicesOptions = ShaderOptions;

/*
 * Leaning slices drop down one after another, left to right (right to left and
 * bottom to top going back). Tweak: SLICES (how many), LEAN (how far a slice's bottom
 * sits right of its top, in screen widths; negative leans the other way) and STAGGER
 * (share of the half between the first and the last slice starting, below 1).
 */
const slices = defineShaderTransition({
    name: "slices",
    defaults: {
        colors: ["#8B5CF6", "#0E7490"],
        fill: "color",
        image: "",
        duration: 1.1,
        layerDelay: 0.3,
        softness: 1,
    },
    ease: "power2.inOut",
    shape: /* glsl */ `
const float SLICES = 7.0;
const float LEAN = 0.2;
const float STAGGER = 0.4;

// Signed size of slice k's covered part at this pixel: > 0 inside it.
// u is the position across the slices (0..SLICES), y the distance from the start edge.
float slice(float k, float u, float y, float q) {
    // Order follows the direction, so going back the last slice leads.
    float order = uDirection > 0.0 ? k : SLICES - 1.0 - k;
    float delay = order / SLICES * STAGGER;
    // Every slice gets the same time to fall, and the last one lands exactly at q = 1.
    float span = 1.0 - (SLICES - 1.0) / SLICES * STAGGER;
    float t = clamp((q - delay) / span, 0.0, 1.0);
    t = 1.0 - (1.0 - t) * (1.0 - t) * (1.0 - t); // ease-out: drops fast, then settles

    // A horizontal front from just above the start edge to just past the far edge.
    float front = mix(-0.03, 1.03, t) - y;

    // Distance inside the slice's sides. The outer slices reach past the screen edge,
    // since the lean pushes their outer side off screen. Slices overlap by 0.03 of a
    // slice, and the sides are scaled up so they stay crisp at any Softness: full
    // neighbours overlap by more than the blur, so no seam shows between them.
    float lo = k == 0.0 ? -1e4 : k;
    float hi = k == SLICES - 1.0 ? 1e4 : k + 1.0;
    float sides = (min(u - lo, hi - u) + 0.03) * 2.0;
    return min(front, sides);
}

float shape(vec2 uv, float q, float layer) {
    float y = uDirection > 0.0 ? uv.y : 1.0 - uv.y;
    // Position across the slices, sheared so the slices lean.
    float u = (uv.x + LEAN * (0.5 - uv.y)) * SLICES;
    float k = clamp(floor(u), 0.0, SLICES - 1.0);
    // Also test the nearest neighbour: the union (max) is continuous across the shared
    // side, so the antialiasing there draws no seam.
    float next = clamp(fract(u) < 0.5 ? k - 1.0 : k + 1.0, 0.0, SLICES - 1.0);
    return max(slice(k, u, y, q), slice(next, u, y, q));
}
`,
});

export default slices;
