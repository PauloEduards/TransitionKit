"use client";

import gsap from "gsap";

import type { TransitionRefs } from "../refs";

import {
    DEFAULT_MULTI_LINE_H_OPTIONS,
    type MultiLineHOptions,
} from "./options";

export async function playMultiLineH(
    refs: TransitionRefs,
    onCovered: () => void,
    options: MultiLineHOptions = {},
) {
    const lines = refs.lines.current;

    if (!lines.length) {
        return;
    }

    const finalOptions = {
        ...DEFAULT_MULTI_LINE_H_OPTIONS,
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

    const startX =
        direction === "right"
            ? -2200
            : 2200;

    const normalEndX =
        direction === "right"
            ? 2200
            : -2200;

    const endX = returnTrip
        ? startX
        : normalEndX;

    gsap.killTweensOf(lines);

    gsap.set(lines, {
        x: startX,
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
                x: 0,
                duration: 1,
                ease: "power2.inOut",

                stagger: {
                    each: 0.025,
                    from: staggerEntry,
                },

                onComplete: onCovered,
            })
            .to(lines, {
                x: endX,
                duration: 1,
                ease: "power2.inOut",

                stagger: {
                    each: 0.025,
                    from: staggerExit,
                },
            });
    });
}