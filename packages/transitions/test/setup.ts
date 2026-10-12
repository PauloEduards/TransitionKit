import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

gsap.registerPlugin(useGSAP);

export const reducedMotion = { matches: false };

// jsdom has no matchMedia; tests flip `reducedMotion.matches` to simulate the OS setting.
// Node-environment tests (registry) have no window at all.
if (typeof window !== "undefined") Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
        get matches() {
            return query.includes("prefers-reduced-motion") ? reducedMotion.matches : false;
        },
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
    }),
});

afterEach(() => {
    if (typeof window !== "undefined") cleanup();
    reducedMotion.matches = false;
});
