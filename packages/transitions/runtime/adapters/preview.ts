import type { RouterAdapter } from "../types";

/** Site-only adapter: "navigating" swaps the simulated page inside a preview. */
export function createPreviewAdapter(onSwap: () => void): RouterAdapter {
    return {
        navigate: () => onSwap(),
        waitForReady: () =>
            new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
        currentHref: () => "preview://page",
    };
}
