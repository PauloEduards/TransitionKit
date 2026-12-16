"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { TransitionKitContext, type NavigateFn, type TransitionState } from "./context";
import { TransitionOverlay, type OverlayMode, type OverlayRequest } from "./TransitionOverlay";
import type { AnyTransition, RouterAdapter } from "./types";

export type TransitionRootProps = {
    adapter: RouterAdapter;
    /** Default transition for every link and `navigate` call. */
    transition: AnyTransition;
    /** Options for the default transition. */
    options?: object;
    /** Animate browser back/forward (reveal only). Default false. */
    animateOnBack?: boolean;
    /** With prefers-reduced-motion: short fade, or instant navigation. Default "fade". */
    reducedMotion?: "fade" | "none";
    /** Max wait (ms) for the new route before revealing anyway. Default 3000. */
    readyTimeout?: number;
    /** Render inside the parent (previews) instead of covering the viewport. */
    contained?: boolean;
    onStateChange?: (state: TransitionState) => void;
    children?: ReactNode;
};

const visuallyHidden = {
    position: "absolute",
    width: 1,
    height: 1,
    margin: -1,
    padding: 0,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    whiteSpace: "nowrap",
    border: 0,
} as const;

function prefersReducedMotion(): boolean {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function focusMain() {
    const main = document.querySelector("main");
    if (!main) return;
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    main.focus({ preventScroll: true });
}

export function TransitionRoot({
    adapter,
    transition,
    options,
    animateOnBack = false,
    reducedMotion = "fade",
    readyTimeout = 3000,
    contained = false,
    onStateChange,
    children,
}: TransitionRootProps) {
    const [state, setStateValue] = useState<TransitionState>("idle");
    const [request, setRequest] = useState<OverlayRequest | null>(null);

    const stateRef = useRef<TransitionState>("idle");
    const activeId = useRef(0);
    const liveRef = useRef<HTMLDivElement>(null);

    // Latest props without re-creating callbacks on every render.
    const latest = useRef({ adapter, transition, options, animateOnBack, reducedMotion, readyTimeout, onStateChange });
    latest.current = { adapter, transition, options, animateOnBack, reducedMotion, readyTimeout, onStateChange };

    const setState = useCallback((next: TransitionState) => {
        stateRef.current = next;
        setStateValue(next);
        latest.current.onStateChange?.(next);
    }, []);

    const start = useCallback(
        (
            href: string,
            mode: OverlayMode,
            definition: AnyTransition,
            overrides: object | undefined,
            origin: { x: number; y: number } | null,
        ) => {
            const id = ++activeId.current;
            const base = definition === latest.current.transition ? latest.current.options : undefined;

            setRequest({
                id,
                href,
                definition,
                options: { ...definition.defaults, ...base, ...overrides },
                origin,
                mode,
            });
            setState(mode === "back" ? "navigating" : "covering");
        },
        [setState],
    );

    const navigate = useCallback<NavigateFn>(
        (href, definition, overrides, origin) => {
            if (stateRef.current !== "idle") return;

            const target = definition ?? latest.current.transition;
            const unsupported = target.supported?.() === false;
            const reduce = prefersReducedMotion();

            // An unsupported transition always fades, even with reducedMotion "none".
            if (!unsupported && reduce && latest.current.reducedMotion === "none") {
                latest.current.adapter.navigate(href);
                return;
            }

            start(href, unsupported || reduce ? "fade" : "full", target, overrides, origin ?? null);
        },
        [start],
    );

    const cancel = useCallback(() => {
        activeId.current++;
        setRequest(null);
        setState("idle");
    }, [setState]);

    const handleCovered = useCallback(
        async (current: OverlayRequest) => {
            if (current.id !== activeId.current) return;
            const { adapter: router, readyTimeout: timeout } = latest.current;

            if (current.mode !== "back") {
                setState("navigating");
                router.navigate(current.href);
                // "instant" overrides CSS scroll-behavior: smooth, which would scroll visibly during reveal.
                if (!contained) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
            }

            await Promise.race([router.waitForReady(current.href), delay(timeout)]);

            if (current.id === activeId.current) setState("revealing");
        },
        [contained, setState],
    );

    const handleDone = useCallback(
        (current: OverlayRequest) => {
            if (current.id !== activeId.current) return;
            setRequest(null);
            setState("idle");

            if (!contained) {
                focusMain();
                if (liveRef.current) liveRef.current.textContent = document.title;
            }
        },
        [contained, setState],
    );

    // A failing transition must never leave a click-blocking overlay behind:
    // clean up, and still take the user where they were going.
    const handleError = useCallback(
        (current: OverlayRequest, error: unknown) => {
            if (current.id !== activeId.current) return;
            console.error("[TransMotionKit] transition failed; navigating without it.", error);

            const navigated = stateRef.current !== "covering";
            cancel();
            if (!navigated && current.mode !== "back") latest.current.adapter.navigate(current.href);
        },
        [cancel],
    );

    // Browser back/forward: cancel an active transition, or reveal the new page.
    useEffect(() => {
        if (contained) return;

        const onPopState = () => {
            if (stateRef.current !== "idle") {
                cancel();
                return;
            }

            const supported = latest.current.transition.supported?.() !== false;
            if (latest.current.animateOnBack && supported && !prefersReducedMotion()) {
                start(latest.current.adapter.currentHref(), "back", latest.current.transition, undefined, null);
            }
        };

        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
    }, [contained, cancel, start]);

    // A transition still in flight when the root unmounts must never resume.
    useEffect(
        () => () => {
            activeId.current++;
        },
        [],
    );

    const kit = useMemo(() => ({ state, navigate, adapter }), [state, navigate, adapter]);

    return (
        <TransitionKitContext.Provider value={kit}>
            {children}
            {request && (
                <TransitionOverlay
                    key={request.id}
                    request={request}
                    contained={contained}
                    onCovered={() => handleCovered(request)}
                    onDone={() => handleDone(request)}
                    onError={(error) => handleError(request, error)}
                />
            )}
            {!contained && <div ref={liveRef} aria-live="polite" style={visuallyHidden} />}
        </TransitionKitContext.Provider>
    );
}
