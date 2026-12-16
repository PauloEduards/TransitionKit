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
/** Extra horizontal stretch, applied around the viewport's vertical center line. */
const STRETCH_X = 1.15;

/** Stroke thick enough to cover the screen along this path. */
const coverWidth = (width: number, height: number) => Math.max(width, height) * 0.25;

/**
 * Fit the authored path to the viewport by scaling its coordinates (M/C only,
 * absolute). Scaling the points instead of the element keeps the stroke
 * uniform and lets dash lengths be measured in real user units — dashing under
 * `non-scaling-stroke` + `pathLength` is unreliable across browsers.
 */
const fitPath = (width: number, height: number) => {
    const sx = width / BOX.width;
    const sy = height / BOX.height;
    let axis = 0;
    return PATH.replace(/[MC]|-?\d*\.?\d+/g, (token) => {
        if (token === "M" || token === "C") {
            axis = 0;
            return token;
        }
        const isX = axis++ % 2 === 0;
        const value = isX
            ? (Number(token) * sx - width / 2) * STRETCH_X + width / 2
            : Number(token) * sy;
        return String(Math.round(value * 100) / 100);
    });
};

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
            style={{ position: "absolute", alignItems: "center", justifyContent: "center",  inset: 0, display: "block" }}
        >
            <path
                className="tmk-draw-path"
                d={fitPath(width, height)}
                stroke={options.color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={0}
            />
        </svg>
    ),

    build: ({ root, width, height }, options) => {
        const path = root.querySelector<SVGPathElement>(".tmk-draw-path");
        const length = path?.getTotalLength?.() ?? 0;
        const thick = coverWidth(width, height);
        const thin = Math.min(width, height) * 0.004;

        // The line is drawn and swells in the same motion, decelerating into
        // the covered state; the reveal retraces it from the start (left) while
        // the stroke thins back down.
        const cover = gsap
            .timeline({ paused: true })
            .fromTo(
                path,
                { strokeDasharray: length, strokeDashoffset: length, strokeWidth: 0 },
                { strokeDashoffset: 0, strokeWidth: thick, duration: options.duration, ease: "power2.out" },
            )
            .addLabel("covered");

        const reveal = gsap
            .timeline({ paused: true })
            .to(path, { strokeDashoffset: -length, strokeWidth: thin, duration: options.duration, ease: "power2.inOut" });

        return { cover, reveal };
    },
});

export default draw;
