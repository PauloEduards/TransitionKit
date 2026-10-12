import { timelineTargets } from "../runtime/timelineTargets";
import type { TransitionTimelines } from "../runtime/types";

export const MAX_ELEMENTS = 60;
export const MAX_DURATION = 2.5;

const FORBIDDEN = [
    "width",
    "height",
    "top",
    "left",
    "margin",
    "padding",
    "filter",
    "backdropFilter",
    "boxShadow",
];
const MAX_STROKE_WIDTH = 100;

function tweensOf(t: TransitionTimelines): gsap.core.Tween[] {
    return [t.cover, t.reveal].flatMap(
        (tl) => tl.getChildren(true, true, false) as gsap.core.Tween[],
    );
}

export function collectTargets(t: TransitionTimelines): Set<Element> {
    return new Set(timelineTargets(t));
}

export function totalDuration(t: TransitionTimelines): number {
    return t.cover.duration() + t.reveal.duration();
}

export function findForbiddenProps(t: TransitionTimelines): string[] {
    const found = new Set<string>();

    for (const tween of tweensOf(t)) {
        const vars = tween.vars as Record<string, unknown>;

        for (const key of FORBIDDEN) {
            if (key in vars) found.add(key);
        }

        const stroke = Number(vars.strokeWidth);
        if (Number.isFinite(stroke) && stroke > MAX_STROKE_WIDTH) found.add("strokeWidth");
    }

    return [...found];
}
