"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";
import { createPreviewAdapter } from "@transmotionkit/transitions/runtime/adapters/preview";
import { useTransitionKit } from "@transmotionkit/transitions/runtime/context";
import { TransitionRoot } from "@transmotionkit/transitions/runtime/TransitionRoot";
import type { AnyTransition } from "@transmotionkit/transitions/runtime/types";

import { cx } from "@/lib/cx";
import { SimulatedPage } from "./SimulatedPage";
import { usePreviewLoop } from "./usePreviewLoop";

type Props = {
    entry: CatalogEntry;
    options: Record<string, unknown>;
    autoplay: boolean;
    /** Wait before the first run once autoplay turns on, ms (loop default when omitted). */
    startDelayMs?: number;
    /** Called each time a run finishes (back to idle). */
    onCycle?: () => void;
    className?: string;
};

function useDefinition(entry: CatalogEntry) {
    const [loaded, setLoaded] = useState<{ slug: string; definition: AnyTransition } | null>(null);

    useEffect(() => {
        let cancelled = false;
        void entry.load().then((module) => {
            if (!cancelled) setLoaded({ slug: entry.slug, definition: module.default });
        });
        return () => {
            cancelled = true;
        };
    }, [entry]);

    return loaded?.slug === entry.slug ? loaded.definition : null;
}

function Driver({
    autoplay,
    startDelayMs,
    onCycle,
}: {
    autoplay: boolean;
    startDelayMs?: number;
    onCycle?: () => void;
}) {
    const { state, navigate } = useTransitionKit();
    const play = () => navigate("preview://next");
    const previous = useRef(state);

    useEffect(() => {
        if (previous.current === "revealing" && state === "idle") onCycle?.();
        previous.current = state;
    }, [state, onCycle]);

    usePreviewLoop(play, { active: autoplay, idle: state === "idle", startDelayMs });

    return null;
}

export function PreviewStage({ entry, options, autoplay, startDelayMs, onCycle, className }: Props) {
    const definition = useDefinition(entry);
    const [page, setPage] = useState<1 | 2>(1);
    const adapter = useMemo(() => createPreviewAdapter(() => setPage((p) => (p === 1 ? 2 : 1))), []);

    return (
        <div
            className={cx(
                "relative aspect-video w-full overflow-hidden rounded-card border border-border [container-type:inline-size]",
                className,
            )}
        >
            <SimulatedPage page={page} />

            {definition && (
                <TransitionRoot adapter={adapter} transition={definition} options={options} contained>
                    <Driver autoplay={autoplay} startDelayMs={startDelayMs} onCycle={onCycle} />
                </TransitionRoot>
            )}
        </div>
    );
}
