"use client";

import gsap from "gsap";

import { defineTransition } from "../../runtime/defineTransition";

export type CircleOptions = {
    /** Disk colors, in sweep order. The last one covers the page. */
    colors?: [string, string, string];
    /** Rim drawn around every disk. */
    ringColor?: string;
    /** Seconds for each half (cover, reveal). */
    duration?: number;
};

/** Vertices of the polygon that approximates the reveal hole. */
const HOLE_POINTS = 48;
/** Rim thickness as a share of the disk diameter. */
const RING_RATIO = 0.05;
/** Delay between disks while covering, and the share of the half each disk takes. */
const OFFSET = 0.125;
const TWEEN = 0.75;

/** Disk diameter whose inner circle (inside the rim) still covers the viewport corners. */
const diskSize = (width: number, height: number) =>
    Math.ceil((Math.hypot(width, height) / (1 - 2 * RING_RATIO)) * 1.02);

/**
 * Clip path that keeps the whole box except a circular hole in the middle.
 * One outline: the box, a zero-width bridge to the circle, the circle, and
 * back — `evenodd` turns the circle into a hole. Every radius yields the same
 * number of points, so GSAP can interpolate between holes.
 */
const holePath = (size: number, radius: number) => {
    const center = size / 2;
    const ring = Array.from({ length: HOLE_POINTS }, (_, index) => {
        const angle = (index / HOLE_POINTS) * Math.PI * 2;
        return [center + radius * Math.cos(angle), center + radius * Math.sin(angle)];
    });
    const points = [[0, 0], [size, 0], [size, size], [0, size], [0, 0], ...ring, ring[0], [0, 0]];

    return `polygon(evenodd, ${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
};

const circle = defineTransition<CircleOptions>({
    name: "circle",

    defaults: {
        colors: ["#0E7490", "#8B5CF6", "#22D3EE"],
        ringColor: "#F1F5F9",
        duration: 1,
    },

    View: ({ options, width, height }) => {
        const size = diskSize(width, height);

        return (
            // The stage carries the mask: one circular hole through every disk.
            <div
                className="tmk-mask"
                style={{
                    position: "absolute",
                    left: (width - size) / 2,
                    top: (height - size) / 2,
                    width: size,
                    height: size,
                }}
            >
                {options.colors.map((color, index) => (
                    <div
                        key={index}
                        className="tmk-disk"
                        style={{
                            position: "absolute",
                            inset: 0,
                            boxSizing: "border-box",
                            borderRadius: "50%",
                            border: `${size * RING_RATIO}px solid ${options.ringColor}`,
                            background: color,
                        }}
                    />
                ))}
            </div>
        );
    },

    build: ({ root, width, height }, options) => {
        const disks = gsap.utils.toArray<Element>(root.querySelectorAll(".tmk-disk"));
        const size = diskSize(width, height);
        // Circumscribed radius: the polygon still clears the whole disk.
        const clearRadius = size / 2 / Math.cos(Math.PI / HOLE_POINTS);
        const tween = options.duration * TWEEN;
        const offset = options.duration * OFFSET;

        // Disks grow from the center, one after the other; the last covers the page.
        const cover = gsap.timeline({ paused: true });
        disks.forEach((disk, index) => {
            cover.fromTo(
                disk,
                { scale: 0 },
                { scale: 1, duration: tween, ease: "expo.inOut" },
                index * offset,
            );
        });
        cover.addLabel("covered");

        // The mask circle opens in the middle and grows past the top disk, so the
        // disks peel away from the center and the page shows through.
        const reveal = gsap.timeline({ paused: true }).fromTo(
            root.querySelector(".tmk-mask"),
            { clipPath: holePath(size, 0) },
            {
                clipPath: holePath(size, clearRadius),
                duration: options.duration,
                ease: "expo.inOut",
                immediateRender: false,
            },
        );

        return { cover, reveal };
    },
});

export default circle;
