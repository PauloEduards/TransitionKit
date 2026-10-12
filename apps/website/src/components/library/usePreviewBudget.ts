"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

import { createPreviewBudget } from "./previewBudget";

const budget = createPreviewBudget(3);

/** True while the element is at least partly on screen. */
function useInView(ref: RefObject<Element | null>): boolean {
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element || typeof IntersectionObserver === "undefined") return;

        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
            threshold: 0.35,
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [ref]);

    return inView;
}

/** Whether this card may animate: visible and holding one of the 3 shared slots. */
export function usePreviewBudget(id: string, ref: RefObject<Element | null>): boolean {
    const visible = useInView(ref);

    useEffect(() => {
        if (!visible) return;
        budget.request(id);
        return () => budget.release(id);
    }, [id, visible]);

    return useSyncExternalStore(
        budget.subscribe,
        () => visible && budget.active().includes(id),
        () => false,
    );
}
