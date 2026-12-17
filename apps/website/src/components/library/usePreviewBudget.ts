"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";

import { useInView } from "@/components/studio/useInView";
import { createPreviewBudget } from "./previewBudget";

const budget = createPreviewBudget(3);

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
