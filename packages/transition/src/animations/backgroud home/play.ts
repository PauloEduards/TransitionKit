"use client";

import gsap from "gsap";

import type { TransitionRefs } from "../refs";
import {
    DEFAULT_AMBIENT_LINES_OPTIONS,
    type AmbientLinesOptions,
} from "./options";

const LINE_TIMINGS = [
    { draw: 10.5, erase: 1.5, delay: 0.0 ,stroke: "#111111" ,strokeWidth: 5,},
    { draw: 10.5, erase: 1.5, delay: 0.0 ,stroke: "#00FF00" ,strokeWidth: 5,},
    { draw: 2.0, erase: 1.8, delay: 2.4 ,stroke: "#000022",strokeWidth: 100,},
    { draw: 2.8, erase: 2.2, delay: 4.0 ,stroke: "#000033",strokeWidth: 15,},
    { draw: 1.8, erase: 1.6, delay: 6.8 ,stroke: "#000044",strokeWidth: 20,},
    { draw: 3.5, erase: 2.8, delay: 8.8 ,stroke: "#000055",strokeWidth: 25,},
    { draw: 3.5, erase: 2.8, delay: 10.8 ,stroke: "#000066",strokeWidth: 30,},
    { draw: 5.5, erase: 10.8, delay: 0.8 ,stroke: "#000077",strokeWidth: 20,},
] as const;

export function stopAmbientLines(
    refs: TransitionRefs,
) {
    const lines = refs.lines.current;

    if (!lines.length) return;

    gsap.killTweensOf(lines);

    gsap.set(lines, {
        opacity: 0,
        strokeDashoffset: 0,
    });
}

export async function playAmbientLines(
    refs: TransitionRefs,
    _onCovered: () => void,
    options: AmbientLinesOptions = {},
): Promise<void> {
    const finalOptions = {
        ...DEFAULT_AMBIENT_LINES_OPTIONS,
        ...options,
    };

    const lines = refs.lines.current;

    if (!lines.length) return;

    stopAmbientLines(refs);

    gsap.set(lines, {
        fill: "none",
        stroke: finalOptions.color1,
        strokeWidth: 50,
        opacity: 1,
    });

    lines.forEach((line, index) => {
        const length = line.getTotalLength();

        const timing =
            LINE_TIMINGS[index] ?? {
                draw: 1,
                erase: 1,
                delay: 0,
                size:1,
            };

        gsap.set(line, {
            strokeDasharray: length,
            strokeDashoffset: length,
            strokeWidth: timing.strokeWidth,
            stroke: timing.stroke ,
        });

        gsap.timeline({
            repeat: -1,
            repeatDelay: 0,
            delay: timing.delay,
        })
        .to(line, {
            strokeDashoffset: 0,
            duration: timing.draw,
            ease: "power2.out",
        })
        .to(line, {
            strokeDashoffset: -length,
                duration: timing.erase,
                ease: "power2.inOut",
            });
    });
}