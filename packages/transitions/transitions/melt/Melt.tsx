"use client";

import { defineShaderTransition, type ShaderOptions } from "../../webgl/shaderTransition";

export type MeltOptions = ShaderOptions;

/*
 * Paint melts down from the top: a sagging, swaying edge with drips that stretch ahead
 * of it, each a thin strand ending in a round bead. Going back, it melts from the bottom up.
 * Tweak: SAG (how deep the broad edge sags), DRIP (length of the longest drip), DRIPS
 * (drip slots across a screen-high square: more = more drips), WIDTH (bead radius of the
 * widest drip) and FILLET (how smoothly a drip joins the edge).
 */
const melt = defineShaderTransition({
    name: "melt",
    defaults: {
        colors: ["#F472B6", "#1A1D23"],
        fill: "color",
        image: "",
        duration: 1.1,
        layerDelay: 0.3,
        softness: 1,
    },
    ease: "power2.inOut",
    shape: /* glsl */ `
const float SAG = 0.12;
const float DRIP = 0.32;
const float DRIPS = 9.0;
const float WIDTH = 0.026;
const float FILLET = 0.04;

// Union of two shapes (> 0 inside) with a rounded joint of size k. At most k / 4 above max(a, b).
float blend(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
    return mix(b, a, h) + k * h * (1.0 - h);
}

// One drip in its slot: a strand hanging from the edge down to a bead. > 0 inside.
// p is (x, y) in screen-high units, edge the edge's y at this x.
float drip(float slot, vec2 p, float edge, float q, float layer) {
    vec2 id = vec2(slot, 7.0 + 13.0 * layer);
    float where = hash(id);
    float size = hash(id + vec2(0.0, 3.0));
    float reach = hash(id + vec2(0.0, 5.0));

    float x = (slot + 0.25 + 0.5 * where) / DRIPS;
    float radius = WIDTH * mix(0.5, 1.0, size);
    // Most drips stay short and a few run long; all of them stretch as the melt moves on.
    float len = DRIP * reach * reach * smoothstep(0.0, 0.8, q);
    float tip = edge + len;

    // The strand starts inside the edge and tapers from 80% to 50% of the bead,
    // which hangs from it through a rounded neck: a drop.
    float along = clamp((p.y - edge) / max(len, 1e-4), 0.0, 1.0);
    float strand = radius * mix(0.8, 0.5, along) - length(p - vec2(x, clamp(p.y, edge - 0.1, tip)));
    float bead = radius - length(p - vec2(x, tip));
    return blend(strand, bead, 0.6 * radius);
}

float shape(vec2 uv, float q, float layer) {
    // Distance from the edge the melt starts at: the top going forward, the bottom going back.
    float y = uDirection > 0.0 ? uv.y : 1.0 - uv.y;
    // Screen-high units across, so drips keep their size on any aspect ratio.
    vec2 p = vec2(uv.x * uRes.x / uRes.y, y);

    // The line the melt hangs from: high enough at q = 0 that even the edge's deepest sag,
    // the widest bead with its neck and the fillet stay out of sight (drips have no
    // length yet), and past the far edge at q = 1, so nothing is left uncovered.
    const float MARGIN = 0.03;
    float line = mix(-SAG - 1.15 * WIDTH - 0.25 * FILLET - MARGIN, 1.0 + MARGIN, q);

    // A broad edge that sags 0..SAG below the line and sways slowly. Two smooth octaves,
    // so it stays liquid rather than frayed. Each layer reads its own patch.
    float t = 0.25 * uTime;
    float sway = 0.7 * noise(vec2(1.7 * p.x - 3.6 * layer, t)) + 0.3 * noise(vec2(4.3 * p.x + 8.9 * layer, 2.0 - t));
    float edge = line + SAG * sway;
    float s = edge - p.y;

    // Drips: this pixel's slot and the nearest neighbouring one (a bead can lean over the
    // shared side). Only their union with the edge is rounded, so they hang from it like
    // real drips while two drips side by side stay apart.
    float slot = floor(p.x * DRIPS);
    float side = fract(p.x * DRIPS) < 0.5 ? -1.0 : 1.0;
    float drips = max(drip(slot, p, edge, q, layer), drip(slot + side, p, edge, q, layer));
    s = blend(s, drips, FILLET);
    // Doubled so Softness blurs half as far: thin strands stay readable even at 2.
    return 2.0 * s;
}
`,
});

export default melt;
