import type { TransitionTimelines } from "./types";

/** Every DOM element animated by the cover and reveal timelines. */
export function timelineTargets(t: TransitionTimelines): Element[] {
    const targets = new Set<Element>();

    for (const tl of [t.cover, t.reveal]) {
        for (const tween of tl.getChildren(true, true, false) as gsap.core.Tween[]) {
            for (const target of tween.targets()) {
                if (target instanceof Element) targets.add(target);
            }
        }
    }

    return [...targets];
}
