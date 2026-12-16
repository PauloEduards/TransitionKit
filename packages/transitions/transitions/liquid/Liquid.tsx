"use client";

import { defineShaderTransition, type ShaderOptions } from "../../webgl/shaderTransition";

export type LiquidOptions = ShaderOptions;

/*
 * A blob grows from the click with a soft, wavy rim that keeps drifting.
 * Tweak: WAVE (how deep the rim folds), WAVE_SCALE (bigger = more, smaller folds),
 * DRIFT (how fast the rim churns) and CALM (how far from the click the waves start).
 * The ease sets the speed curve of each half; shadow darkens just outside the top layer.
 */
const liquid = defineShaderTransition({
    name: "liquid",
    defaults: {
        colors: ["#8B5CF6", "#120F17"],
        fill: "color",
        image: "",
        duration: 1.1,
        layerDelay: 0.3,
        softness: 1,
    },
    shadow: 0.3,
    ease: "power2.inOut",
    shape: /* glsl */ `
const float WAVE = 0.3;
const float WAVE_SCALE = 1.7;
const float DRIFT = 0.4;
const float CALM = 0.35;

// Two octaves of drifting value noise, in 0..1. More octaves would fray the rim.
float swell(vec2 f, float t) {
    return 0.65 * noise(f + vec2(t, -0.6 * t)) + 0.35 * noise(2.1 * f + vec2(5.3 - 0.8 * t, t));
}

float shape(vec2 uv, float q, float layer) {
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2(uv.x * aspect, uv.y);
    vec2 origin = vec2(uOrigin.x * aspect, uOrigin.y);
    float d = distance(p, origin);
    float far = length(max(origin, vec2(aspect, 1.0) - origin)); // to the farthest corner

    // Noise read through a slowly bending lens, so the folds flow instead of just sliding.
    // Each layer reads its own patch, so the two rims never match.
    vec2 f = p * WAVE_SCALE + layer * vec2(7.31, -3.17);
    float t = uTime * DRIFT;
    vec2 bend = vec2(noise(0.7 * f + t), noise(0.7 * f - t + 3.1));
    // Only ever pulls the rim inward (0..WAVE), and not at all near the click,
    // so the click point is always covered first.
    float wobble = WAVE * swell(f + 0.6 * bend, t) * smoothstep(0.0, CALM, d);

    // Radius runs from just below 0 (nothing covered, not even the click pixel)
    // to past the farthest corner plus the deepest fold (everything covered).
    float radius = mix(-0.02, far + WAVE + 0.04, q);
    return radius - d - wobble;
}
`,
});

export default liquid;
