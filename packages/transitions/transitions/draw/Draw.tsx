"use client";

import gsap from "gsap";

import { defineTransition } from "../../runtime/defineTransition";

export type DrawOptions = {
    /** Stroke color. */
    color?: string;
    /** Seconds for each half (cover, reveal). */
    duration?: number;
};

// Path authored in a 1921×1035 box, stretched to the real viewport below.
const PATH =
    "M27.502 52.4619C1131.5 -59.5389 -170.385 226.226 80.502 494.462C268.502 695.462 839.002 -181.538 1062 90.4618C1285 362.462 -195.998 639.962 128.002 958.961C452.002 1277.96 1407.68 -317.766 1697 110.462C1910.5 426.462 531.755 615.562 813.502 958.961C1042 1237.46 1584 190.462 1807.5 494.462C2031 798.462 524.502 1066.96 1893 933.962";
const BOX = { width: 1921, height: 1035 };

/** Stroke thick enough to cover the screen along this path. */
const coverWidth = (width: number, height: number) => Math.max(width, height) * 0.3;

const draw = defineTransition<DrawOptions>({
    name: "draw",

    defaults: {
        color: "#22D3EE",
        duration: 1.2,
    },

    View: ({ options, width, height }) => (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            width="100%"
            height="100%"
            fill="none"
            style={{ position: "absolute", inset: 0, display: "block" }}
        >
            <g transform={`scale(${width / BOX.width} ${height / BOX.height})`}>
                <path
                    className="tmk-draw-path"
                    d={PATH}
                    pathLength={1}
                    stroke={options.color}
                    strokeLinecap="round"
                    strokeWidth={0}
                    vectorEffect="non-scaling-stroke"
                />
            </g>
        </svg>
    ),

    build: ({ root, width, height }, options) => {
        const path = root.querySelector(".tmk-draw-path");
        const thick = coverWidth(width, height);
        const thin = Math.min(width, height) * 0.03;

        // Draw the line first, then swell it — growing both at once covers
        // the screen before the line is ever visible.
        const cover = gsap
            .timeline({ paused: true })
            .fromTo(
                path,
                { strokeDasharray: 1, strokeDashoffset: 1, strokeWidth: 0 },
                { strokeDashoffset: 0, strokeWidth: thin * 2, duration: options.duration * 0.55, ease: "power2.inOut" },
            )
            .to(path, { strokeWidth: thick, duration: options.duration * 0.45, ease: "power2.in" })
            .addLabel("covered");

        const reveal = gsap
            .timeline({ paused: true, defaults: { duration: options.duration } })
            .to(path, { strokeDashoffset: -1, strokeWidth: thin, ease: "power2.inOut" });

        return { cover, reveal };
    },
});

export default draw;
