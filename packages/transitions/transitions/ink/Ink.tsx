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
const float SWIRL = 3.0;
const float FLOW = 0.25;

float shape(vec2 uv, float q, float layer) {
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2(uv.x * aspect, uv.y);
    vec2 origin = vec2(uOrigin.x * aspect, uOrigin.y);
    float far = length(max(origin, vec2(aspect, 1.0) - origin)); // to the farthest corner
    float reach = distance(p, origin) / far; // 0 at the click, 1 at the farthest corner

    // Warp the domain twice: noise displaces where the next noise is read.
    vec2 f = p * SCALE + layer * vec2(3.7, 11.3);
    float t = uTime * FLOW;
    vec2 warp1 = vec2(fbm(f + vec2(0.0, t)), fbm(f + vec2(5.2, 1.3) - t));
    vec2 warp2 = vec2(
        fbm(f + SWIRL * warp1 + vec2(1.7, 9.2) + 0.5 * t),
        fbm(f + SWIRL * warp1 + vec2(8.3, 2.8) - 0.5 * t)
    );
    float ink = fbm(f + SWIRL * warp2);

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
