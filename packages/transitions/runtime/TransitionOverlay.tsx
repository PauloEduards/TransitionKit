"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import { overlayOrigin } from "./overlayOrigin";
import { timelineTargets } from "./timelineTargets";
import type { AnyTransition, TransitionTimelines } from "./types";

gsap.registerPlugin(useGSAP);

export type OverlayMode = "full" | "fade" | "back";

export type OverlayRequest = {
    id: number;
    href: string;
    definition: AnyTransition;
    options: Record<string, unknown>;
    /** Click position in viewport coordinates, or null without a click. */
    origin: { x: number; y: number } | null;
    mode: OverlayMode;
};

type Props = {
    request: OverlayRequest;
    contained: boolean;
    /** Called once the screen is covered; resolves when it is safe to reveal. */
    onCovered: () => Promise<void>;
    onDone: () => void;
    /** Any failure while building or running; the root cleans up and navigates. */
    onError: (error: unknown) => void;
};

const FADE_SECONDS = 0.15;

const fixedStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: 2147483000,
    overflow: "hidden",
    pointerEvents: "auto",
};

const containedStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    zIndex: 10,
    overflow: "hidden",
    pointerEvents: "auto",
};

function fadeColor(definition: AnyTransition, options: Record<string, unknown>): string {
    const cover = definition.coverColor?.(options as never);
    if (cover !== undefined) return cover;
    if (typeof options.color === "string") return options.color;
    if (Array.isArray(options.colors) && typeof options.colors[0] === "string") {
        return options.colors[0];
    }
    return "#000";
}

function buildFade(panel: Element): TransitionTimelines {
    return {
        cover: gsap
            .timeline({ paused: true })
            .fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE_SECONDS })
            .addLabel("covered"),
        reveal: gsap
            .timeline({ paused: true })
            .to(panel, { autoAlpha: 0, duration: FADE_SECONDS }),
    };
}

function playToEnd(tl: gsap.core.Timeline): Promise<void> {
    return new Promise((resolve) => {
        tl.eventCallback("onComplete", () => resolve());
        tl.play();
    });
}

export function TransitionOverlay({ request, contained, onCovered, onDone, onError }: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState<{ width: number; height: number } | null>(() =>
        contained ? null : { width: window.innerWidth, height: window.innerHeight },
    );

    // Contained overlays take their parent's size; measured once, before paint.
    useLayoutEffect(() => {
        if (!contained || !rootRef.current) return;
        const rect = rootRef.current.getBoundingClientRect();
        setSize({ width: rect.width, height: rect.height });
    }, [contained]);

    useGSAP(
        () => {
            const root = rootRef.current;
            if (!size || !root) return;

            let cancelled = false;
            const { definition, options, mode } = request;
            const origin = overlayOrigin(request.origin, root.getBoundingClientRect(), size.width, size.height);
            const direction = mode === "back" ? "back" : "forward";

            let timelines: TransitionTimelines;
            try {
                timelines =
                    mode === "fade"
                        ? buildFade(root.firstElementChild as Element)
                        : definition.build({ root, ...size, origin, direction }, options as never);
            } catch (error) {
                onError(error);
                return;
            }

            // Canvas transitions tween plain objects; GSAP warns on an empty target list.
            const targets = timelineTargets(timelines);
            if (targets.length > 0) gsap.set(targets, { willChange: "transform" });

            const run = async () => {
                if (mode === "back") {
                    timelines.cover.progress(1);
                } else {
                    await playToEnd(timelines.cover);
                }
                if (cancelled) return;

                await onCovered();
                if (cancelled) return;

                await playToEnd(timelines.reveal);
                if (cancelled) return;

                onDone();
            };

            run().catch((error: unknown) => {
                if (!cancelled) onError(error);
            });

            return () => {
                cancelled = true;
            };
        },
        { scope: rootRef, dependencies: [size] },
    );

    const View = request.definition.View;

    return (
        <div
            ref={rootRef}
            data-tmk-overlay={contained ? "contained" : "fixed"}
            aria-hidden="true"
            style={contained ? containedStyle : fixedStyle}
        >
            {size &&
                (request.mode === "fade" ? (
                    <div
                        data-tmk-fade=""
                        style={{
                            position: "absolute",
                            inset: 0,
                            background: fadeColor(request.definition, request.options),
                        }}
                    />
                ) : (
                    <View options={request.options as never} width={size.width} height={size.height} />
                ))}
        </div>
    );
}
