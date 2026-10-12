"use client";

import gsap from "gsap";

import type { TransitionRefs } from "../refs";
import {
    DEFAULT_DRAW_OPTIONS,
    type DrawOptions,
} from "./options";

export async function playDraw(
    refs: TransitionRefs,
    onCovered: () => void,
    options: DrawOptions = {},
) {
    const finalOptions = {
        ...DEFAULT_DRAW_OPTIONS,
        ...options,
    };

    const path = refs.path.current;

    if (!path) return;

    const length = path.getTotalLength();

    gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
        strokeWidth: 0,
        opacity: 1,
        stroke: finalOptions.color,
    });

    return new Promise<void>((resolve) => {
        gsap
            .timeline({
                onComplete: resolve,
            })
            .to(path, {
                strokeDashoffset: 0,
                strokeWidth: 500,
                duration: 1.5,
                ease: "power2.out",
                onComplete: onCovered,
            })
            .to(path, {
                strokeDashoffset: -length,
                strokeWidth: 30,
                duration: 1.5,
                ease: "power2.inOut",
            });
    });
}