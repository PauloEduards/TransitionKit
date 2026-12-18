"use client";

import gsap from "gsap";

import { defineTransition } from "../../runtime/defineTransition";

type GridOrigin = "start" | "end" | "center" | "edges" | "random";

export type SquareFillOptions = {
    color?: string;
    /** Preferred square size in px; grows when needed to stay ≤ MAX_CELLS squares. */
    squareSize?: number;
    /** Where the wave starts. */
    from?: GridOrigin;
    /** "reverse": leave from the opposite corner; "same": leave from where it started. */
    exitMode?: "same" | "reverse";
    /** Seconds for each half (cover, reveal). */
    duration?: number;
};

/**
 * Cell cap. Enough for 20px squares on a 1280×720 viewport (64×36 = 2304);
 * larger viewports get bigger squares. Far past the 60-element budget: see
 * the `elementCount` exception in square-fill.meta.ts.
 */
export const MAX_CELLS = 2500;

/** Square size and grid that cover the viewport with at most MAX_CELLS cells. */
export function gridFor(width: number, height: number, squareSize: number) {
    let size = Math.max(squareSize, Math.sqrt((width * height) / MAX_CELLS));
    let cols = Math.ceil(width / size);
    let rows = Math.ceil(height / size);

    // Rounding up can push the count over the budget; grow until it fits.
    while (rows * cols > MAX_CELLS) {
        size *= 1.05;
        cols = Math.ceil(width / size);
        rows = Math.ceil(height / size);
    }

    return { size, rows, cols };
}

const mirror = (from: GridOrigin): GridOrigin =>
    from === "start" ? "end" : from === "end" ? "start" : from;

const squareFill = defineTransition<SquareFillOptions>({
    name: "square-fill",

    defaults: {
        color: "#22D3EE",
        squareSize: 80,
        from: "start",
        exitMode: "reverse",
        duration: 1,
    },

    View: ({ options, width, height }) => {
        const { size, rows, cols } = gridFor(width, height, options.squareSize);

        return (
            <div
                style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    display: "grid",
                    gridTemplateColumns: `repeat(${cols}, ${size}px)`,
                    gridAutoRows: `${size}px`,
                }}
            >
                {Array.from({ length: rows * cols }, (_, index) => (
                    <div
                        key={index}
                        className="tmk-square"
                        // +1px overlap hides seams between neighbours.
                        style={{ width: size + 1, height: size + 1, background: options.color }}
                    />
                ))}
            </div>
        );
    },

    build: ({ root, width, height }, options) => {
        const cells = root.querySelectorAll(".tmk-square");
        const { rows, cols } = gridFor(width, height, options.squareSize);
        const grid: [number, number] = [rows, cols];
        const exitFrom = options.exitMode === "reverse" ? mirror(options.from) : options.from;

        // Tween + stagger spread always add up to `duration`.
        const tween = options.duration * 0.4;
        const spread = options.duration * 0.6;

        const cover = gsap
            .timeline({ paused: true, defaults: { duration: tween } })
            .fromTo(
                cells,
                { autoAlpha: 0, scale: 0.6 },
                {
                    autoAlpha: 1,
                    scale: 1,
                    ease: "power2.out",
                    stagger: { grid, from: options.from, amount: spread },
                },
            )
            .addLabel("covered");

        const reveal = gsap
            .timeline({ paused: true, defaults: { duration: tween } })
            .to(cells, {
                autoAlpha: 0,
                scale: 0.6,
                ease: "power2.in",
                stagger: { grid, from: exitFrom, amount: spread },
            });

        return { cover, reveal };
    },
});

export default squareFill;
