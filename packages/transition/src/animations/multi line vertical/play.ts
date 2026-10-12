"use client";

import gsap from "gsap";

import type { TransitionRefs } from "../refs";

import {
    DEFAULT_MULTI_LINE_V_OPTIONS,
    type MultiLineVOptions,
} from "./options";

export async function playMultiLineV(
    refs: TransitionRefs,
    onCovered: () => void,
    options: MultiLineVOptions = {},
) {
    const lines = refs.lines.current;

    if (!lines.length) {
        return;
    }

    const finalOptions = {
        ...DEFAULT_MULTI_LINE_V_OPTIONS,
        ...options,
    };

    const {
        color1,
        color2,
        color3,
        direction,
        staggerEntry,
        staggerExit,
        returnTrip,
    } = finalOptions;

    const colors = [color1, color2, color3];

    const startY =
        direction === "bottom"
            ? -2200
            : 2200;

    const normalEndY =
        direction === "bottom"
            ? 2200
            : -2200;

    const endY = returnTrip
        ? startY
        : normalEndY;

    gsap.killTweensOf(lines);

    gsap.set(lines, {
        y: startY,
    });

    lines.forEach((line, index) => {
        gsap.set(line, {
            fill: colors[index % colors.length],
        });
    });

    return new Promise<void>((resolve) => {
        gsap
            .timeline({
                onComplete: resolve,
            })
            .to(lines, {
                y: 0,
                duration: 1,
                ease: "power2.inOut",

                stagger: {
                    each: 0.025,
                    from: staggerEntry,
                },

                onComplete: onCovered,
            })
            .to(lines, {
                y: endY,
                duration: 1,
                ease: "power2.inOut",

                stagger: {
                    each: 0.025,
                    from: staggerExit,
                },
            });
    });
}