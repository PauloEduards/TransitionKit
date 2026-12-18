"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTransitionKit, type TransitionState } from "@transmotionkit/transitions/runtime/context";
import { TransitionRoot } from "@transmotionkit/transitions/runtime/TransitionRoot";
import type { AnyTransition, RouterAdapter } from "@transmotionkit/transitions/runtime/types";

export type DemoRun = {
    id: number;
    definition: AnyTransition;
    /** Options as they were when Play was pressed. */
    options: Record<string, unknown>;
    /** Click position in viewport coordinates; the screen center without one. */
    origin?: { x: number; y: number };
};

// The page never changes: "navigating" is a no-op and the next frame counts as ready.
const stayOnPage: RouterAdapter = {
    navigate: () => {},
    waitForReady: () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
    currentHref: () => "demo://current",
};

function Start({ origin }: { origin?: DemoRun["origin"] }) {
    const { navigate } = useTransitionKit();

    useEffect(() => {
        // Deferred past mount: under StrictMode the root re-runs its effects once,
        // which would orphan a run started synchronously here.
        const timeout = setTimeout(() => navigate("demo://current", undefined, undefined, origin));
        return () => clearTimeout(timeout);
    }, [navigate, origin]);

    return null;
}

/**
 * Plays the transition over the whole viewport, exactly as it would run in an app,
 * but covers and reveals the same page instead of navigating.
 */
export function FullscreenDemo({ run, onDone }: { run: DemoRun; onDone: () => void }) {
    const previous = useRef<TransitionState>("idle");
    const onDoneRef = useRef(onDone);

    useEffect(() => {
        onDoneRef.current = onDone;
    });

    const handleState = (state: TransitionState) => {
        if (state === "idle" && previous.current !== "idle") onDoneRef.current();
        previous.current = state;
    };

    // Fixed wrapper + contained root: the overlay sizes to the viewport but never
    // scrolls the page or moves focus the way a real navigation does.
    return createPortal(
        <div data-tmk-demo="" className="pointer-events-none fixed inset-0 z-[2147483000]">
            <TransitionRoot
                adapter={stayOnPage}
                transition={run.definition}
                options={run.options}
                contained
                onStateChange={handleState}
            >
                <Start origin={run.origin} />
            </TransitionRoot>
        </div>,
        document.body,
    );
}
