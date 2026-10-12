"use client";

import gsap from "gsap";

import type { TransitionRefs } from "../refs";

import {
    DEFAULT_DIAGONAL_LINE_OPTIONS,
    type DiagonalLineOptions,
} from "./options";

export async function playDiagonalLine(
    refs: TransitionRefs,
    onCovered: () => void,
    options: DiagonalLineOptions = {},
) {
    const finalOptions = {
        ...DEFAULT_DIAGONAL_LINE_OPTIONS,
        ...options,
    };

    const line1 = refs.line1.current;
    const line2 = refs.line2.current;
    const line3 = refs.line3.current;
    const mask = refs.mask.current;

    if (!line1 || !line2 || !line3 || !mask) {
        return;
    }

    gsap.set([line1, line2, line3, mask], {
        attr: {
            transform: `rotate(${finalOptions.angle} 960.5 517.5)`,
        },
    });

    gsap.set(line1, {
        strokeWidth: 0,
        stroke: finalOptions.color1,
    });

    gsap.set(line2, {
        strokeWidth: 0,
        stroke: finalOptions.color2,
    });

    gsap.set(line3, {
        strokeWidth: 0,
        stroke: finalOptions.color3,
    });

    gsap.set(mask, {
        strokeWidth: 0,
    });

    return new Promise<void>((resolve) => {
        gsap
            .timeline({
                onComplete: resolve,
            })
            .to(line1, {
                strokeWidth: 2800,
                duration: 0.8,
                ease: "power2.in",
                onComplete: onCovered,
            })
            .to(
                line2,
                {
                    strokeWidth: 2800,
                    duration: 0.9,
                    ease: "power2.in",
                },
                "<0.10",
            )
            .to(
                line3,
                {
                    strokeWidth: 2800,
                    duration: 1.1,
                    ease: "power2.in",
                },
                "<0.20",
            )
            .to(
                mask,
                {
                    strokeWidth: 2800,
                    duration: 1.15,
                    ease: "power1.in",
                },
                "<0.70",
            );
    });
}