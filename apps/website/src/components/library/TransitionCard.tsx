"use client";

import { useRef } from "react";
import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";
import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { PreviewStage } from "@/components/studio/PreviewStage";
import { categoryLabel } from "@/lib/catalog";
import { usePlayback } from "@/components/studio/playback";
import { usePreviewBudget } from "./usePreviewBudget";

export function TransitionCard({ entry }: { entry: CatalogEntry }) {
    const ref = useRef<HTMLDivElement>(null);
    const granted = usePreviewBudget(entry.slug, ref);
    const { paused } = usePlayback();
    const animate = granted && !paused;

    return (
        <div ref={ref}>
            <TransitionLink
                href={`/transitions/${entry.slug}`}
                className="group block rounded-card focus-visible:outline-offset-4"
            >
                <PreviewStage
                    entry={entry}
                    options={entry.defaults}
                    autoplay={animate}
                    className="transition-colors duration-(--duration-base) group-hover:border-text-subtle"
                />
                <div className="mt-4 flex items-baseline justify-between gap-4">
                    <h2 className="font-semibold text-text">{entry.name}</h2>
                    <span className="text-sm text-text-subtle">{categoryLabel(entry.category)}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-text-muted">{entry.description}</p>
            </TransitionLink>
        </div>
    );
}
