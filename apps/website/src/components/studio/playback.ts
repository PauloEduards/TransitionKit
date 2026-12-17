"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

// One page-wide choice shared by every preview (hero, studio, library cards).
let choice: "play" | "pause" | null = null;
const listeners = new Set<() => void>();

function subscribeChoice(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function subscribeMotion(listener: () => void) {
    const media = window.matchMedia(QUERY);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
}

/**
 * Whether looping previews are paused. Starts paused for reduced-motion users;
 * anyone can toggle it (WCAG 2.2.2 — pause for auto-playing motion).
 */
export function usePlayback(): { paused: boolean; toggle: () => void } {
    const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(QUERY).matches, () => false);
    const current = useSyncExternalStore(subscribeChoice, () => choice, () => null);
    const paused = current ? current === "pause" : reduced;

    const toggle = () => {
        choice = paused ? "play" : "pause";
        listeners.forEach((listener) => listener());
    };

    return { paused, toggle };
}
