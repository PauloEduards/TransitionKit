"use client";

import { defineShaderTransition, type ShaderOptions } from "../../webgl/shaderTransition";

export type PixelsOptions = ShaderOptions;

/*
 * Square cells grow into place in a wave that spreads from the click.
 * Tweak: ROWS (grid size: cells from top to bottom), WAVE (share of the half the wave
 * takes to cross the screen, at most 0.6), JITTER (randomness in each cell's start)
 * and ROUND (how round a cell is while it grows).
 */
const pixels = defineShaderTransition({
    name: "pixels",
    defaults: {
        colors: ["#22D3EE", "#0E7490"],
        fill: "color",
        image: "",
        duration: 1.1,
        layerDelay: 0.3,
        softness: 1,
    },
    ease: "power2.inOut",
    shape: /* glsl */ `
const float ROWS = 22.0;
const float WAVE = 0.55;
const float JITTER = 0.05;
const float ROUND = 0.6;

// How much of one cell is covered: > 0 inside its square, in cell units.
float cellSquare(vec2 grid, vec2 cell, vec2 shift, vec2 origin, float far, float q, float layer) {
    // The cell starts when the wave reaches its center, plus a little noise (at most 0.6).
    vec2 center = (cell + 0.5 - shift) / ROWS; // same space as origin
    float start = distance(center, origin) / far * WAVE;
    start = clamp(start + (hash(cell + layer * 19.7) - 0.5) * 2.0 * JITTER, 0.0, 0.6);

    // Grows over 0.4 of q at most, so every cell is full by q = 1. Eases out: pops, then settles.
    float grow = clamp((q - start) / 0.4, 0.0, 1.0);
    grow = 1.0 - pow(1.0 - grow, 3.0);

    // Rounded square: round while small, square and a bit larger than the cell when full,
    // so full neighbours overlap by more than the antialiasing width (no seams).
    float extent = grow * 0.58;
    float radius = extent * ROUND * (1.0 - grow * grow);
    vec2 corner = abs(grid - cell - 0.5) - (extent - radius);
    float box = length(max(corner, 0.0)) + min(max(corner.x, corner.y), 0.0) - radius;
    // The small offset keeps even the cell's center pixel out at q = 0.
    return -box - 0.04 * (1.0 - grow);
}

float shape(vec2 uv, float q, float layer) {
    float aspect = uRes.x / uRes.y;
    // Grid space: one unit per cell, columns centered so both edges cut the same amount.
    float columns = aspect * ROWS;
    vec2 shift = vec2((ceil(columns) - columns) * 0.5, 0.0);
    vec2 grid = vec2(uv.x * columns, uv.y * ROWS) + shift;
    vec2 cell = floor(grid);

    vec2 origin = vec2(uOrigin.x * aspect, uOrigin.y);
    float far = length(max(origin, vec2(aspect, 1.0) - origin)); // to the farthest corner

    // Full squares overlap their neighbours, so also test the three cells nearest this pixel.
    // The union (max) is continuous across cell edges, so the antialiasing draws no seams.
    vec2 side = step(0.5, grid - cell) * 2.0 - 1.0;
    float inside = cellSquare(grid, cell, shift, origin, far, q, layer);
    inside = max(inside, cellSquare(grid, cell + vec2(side.x, 0.0), shift, origin, far, q, layer));
    inside = max(inside, cellSquare(grid, cell + vec2(0.0, side.y), shift, origin, far, q, layer));
    inside = max(inside, cellSquare(grid, cell + side, shift, origin, far, q, layer));
    // Cell units to uv units, times 8: crisp squares that Softness only blurs a little,
    // so even at Softness 2 full neighbours overlap by more than the blur (no grid shows).
    return inside * 8.0 / ROWS;
}
`,
});

export default pixels;
