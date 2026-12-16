"use client";

import { defineShaderTransition, type ShaderOptions } from "../../webgl/shaderTransition";

export type InkOptions = ShaderOptions;

/*
 * Ink spreads from the click along a twice-warped noise field, so its edge curls and bleeds.
 * Tweak: TURBULENCE (how far the edge strays from a circle), SCALE (size of the swirls:
 * bigger = finer), SWIRL (how strongly the field folds onto itself) and FLOW (how fast it churns).
 */
const ink = defineShaderTransition({
    name: "ink",
    defaults: {
        colors: ["#22D3EE", "#0B1220"],
        fill: "color",
        image: "",
        duration: 1.1,
        layerDelay: 0.3,
        softness: 1,
    },
    ease: "power2.inOut",
    shape: /* glsl */ `
const float TURBULENCE = 0.8;
const float SCALE = 2.6;
const float SWIRL = 3.2;
const float FLOW = 0.25;

// Three rotated octaves of value noise, in 0..1: a cheaper fbm for the warp lookups.
float churn(vec2 p) {
    const mat2 spin = mat2(0.47, 0.88, -0.88, 0.47); // about 62 degrees
    float a = noise(p);
    p = spin * p * 2.2 + vec2(4.6, -2.9);
    float b = noise(p);
    p = spin * p * 2.2 + vec2(-6.1, 3.4);
    float c = noise(p);
    return (4.0 * a + 2.0 * b + c) / 7.0;
}

float shape(vec2 uv, float q, float layer) {
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2(uv.x * aspect, uv.y);
    vec2 origin = vec2(uOrigin.x * aspect, uOrigin.y);
    float far = length(max(origin, vec2(aspect, 1.0) - origin)); // to the farthest corner
    float reach = distance(p, origin) / far; // 0 at the click, 1 at the farthest corner

    // Warp the domain twice: a drifting flow field moves where the eddies are read,
    // and the eddies move where the final, detailed noise is read.
    vec2 f = p * SCALE + layer * vec2(-6.4, 2.1);
    float t = uTime * FLOW;
    vec2 flow = vec2(churn(f + vec2(t, 0.0)), churn(f.yx + vec2(-3.3, t))) - 0.5;
    vec2 g = f + SWIRL * flow;
    vec2 eddy = vec2(churn(g + vec2(-0.5 * t, 6.8)), churn(g.yx + vec2(2.4, 0.5 * t - 7.5))) - 0.5;
    float ink = fbm(f + SWIRL * eddy);

    // The noise grows in with the distance (calm at the click, so it is covered first).
    // calm <= reach / (TURBULENCE / 2) keeps spread >= 0, and calm < 1 keeps it
    // below 1 + TURBULENCE / 2.
    float calm = reach / sqrt(reach * reach + 0.25 * TURBULENCE * TURBULENCE);
    float spread = reach + TURBULENCE * (ink - 0.5) * calm;

    // Covered where the ink has spread past this pixel. The margins keep q = 0 below 0
    // everywhere (even at the click) and q = 1 above 0 everywhere.
    const float MARGIN = 0.04;
    float level = mix(-MARGIN, 1.0 + 0.5 * TURBULENCE + MARGIN, q);
    return (level - spread) * far;
}
`,
});

export default ink;
