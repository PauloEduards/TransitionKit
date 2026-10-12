"use client";

import gsap from "gsap";

import { defineTransition } from "../../runtime/defineTransition";

export type DiagonalWipeOptions = {
    /** Band colors, in sweep order. The last one covers the page. */
    colors?: [string, string, string];
    /** Sweep angle in degrees. */
    angle?: number;
    /** Seconds; drives both the sweep and the exit. */
    duration?: number;
};

const diagonalWipe = defineTransition<DiagonalWipeOptions>({
    name: "diagonal-wipe",

    defaults: {
        colors: ["#22D3EE", "#252A33", "#0E7490"],
        angle: 45,
        duration: 0.9,
    },

    View: ({ options, width, height }) => {
        // A square as wide as the viewport diagonal covers it at any angle.
        const side = Math.ceil(Math.hypot(width, height));

        return (
            <div
                className="tmk-wipe-stage"
                style={{
                    position: "absolute",
                    left: (width - side) / 2,
                    top: (height - side) / 2,
                    width: side,
                    height: side,
                    transform: `rotate(${options.angle}deg)`,
                }}
            >
                {options.colors.map((color, index) => (
                    <div
                        key={index}
                        className="tmk-wipe-band"
                        style={{ position: "absolute", inset: 0, background: color }}
                    />
                ))}
            </div>
        );
    },

    build: ({ root }, options) => {
        const stage = root.querySelector(".tmk-wipe-stage");
        const bands = root.querySelectorAll(".tmk-wipe-band");
        const sweep = options.duration * 0.7;

        const cover = gsap.timeline({
            paused: true,
            defaults: { duration: sweep, ease: "power3.inOut" },
        });
        bands.forEach((band, index) => {
            cover.fromTo(band, { xPercent: -100 }, { xPercent: 0 }, index === 0 ? 0 : "<0.1");
        });
        cover.addLabel("covered");

        const reveal = gsap
            .timeline({ paused: true })
            .fromTo(
                stage,
                { clipPath: "inset(0% 0% 0% 0%)" },
                { clipPath: "inset(0% 0% 0% 100%)", duration: options.duration, ease: "power2.inOut" },
            );

        return { cover, reveal };
    },
});

export default diagonalWipe;
