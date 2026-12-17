"use client";

import gsap from "gsap";

import { defineTransition } from "../../runtime/defineTransition";

export type StaggerFrom = "start" | "end" | "center" | "edges" | "random";

export type MultiLineOptions = {
    /** Bar colors, cycled across the bars. */
    colors?: [string, string, string];
    /** Number of bars. */
    quantity?: number;
    /** "x": bars slide horizontally; "y": bars slide vertically. */
    axis?: "x" | "y";
    /** "forward": left→right / top→bottom; "backward": the opposite. */
    direction?: "forward" | "backward";
    /** Which bar enters first. */
    staggerFrom?: StaggerFrom;
    /** Which bar leaves first. */
    exitFrom?: StaggerFrom;
    /** Leave back toward the side the bars came from. */
    returnTrip?: boolean;
    /** Seconds for each half (cover, reveal). */
    duration?: number;
};

const multiLine = defineTransition<MultiLineOptions>({
    name: "multi-line",

    defaults: {
        colors: ["#22D3EE", "#8B5CF6", "#0E7490"],
        quantity: 16,
        axis: "x",
        direction: "forward",
        staggerFrom: "start",
        exitFrom: "start",
        returnTrip: false,
        duration: 0.9,
    },

    View: ({ options }) => (
        <div
            style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                // Horizontal sweeps stack bars vertically, and vice versa.
                flexDirection: options.axis === "x" ? "column" : "row",
            }}
        >
            {Array.from({ length: options.quantity }, (_, index) => (
                <div
                    key={index}
                    className="tmk-line"
                    style={{
                        flex: "1 1 0",
                        // 1px overlap hides hairline seams between bars.
                        [options.axis === "x" ? "marginBottom" : "marginRight"]: -1,
                        background: options.colors[index % options.colors.length],
                    }}
                />
            ))}
        </div>
    ),

    build: ({ root }, options) => {
        const bars = root.querySelectorAll(".tmk-line");
        const prop = options.axis === "x" ? "xPercent" : "yPercent";
        const start = options.direction === "forward" ? -100 : 100;
        const end = options.returnTrip ? start : -start;

        // Tween + stagger spread always add up to `duration`.
        const tween = options.duration * 0.6;
        const spread = options.duration * 0.4;

        const cover = gsap
            .timeline({ paused: true, defaults: { duration: tween, ease: "power2.inOut" } })
            .fromTo(
                bars,
                { [prop]: start },
                { [prop]: 0, stagger: { amount: spread, from: options.staggerFrom } },
            )
            .addLabel("covered");

        const reveal = gsap
            .timeline({ paused: true, defaults: { duration: tween, ease: "power2.inOut" } })
            .to(bars, { [prop]: end, stagger: { amount: spread, from: options.exitFrom } });

        return { cover, reveal };
    },
});

export default multiLine;
