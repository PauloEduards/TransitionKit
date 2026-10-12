"use client";

import { useCallback, useState } from "react";
import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { PreviewStage } from "@/components/studio/PreviewStage";
import { catalog } from "@/lib/catalog";

/** Live stage that plays every transition in turn. */
export function HeroShowcase() {
    const [index, setIndex] = useState(0);
    const entry = catalog[index % catalog.length];
    const next = useCallback(() => setIndex((i) => i + 1), []);

    return (
        <figure className="space-y-3">
            <PreviewStage
                entry={entry}
                options={entry.defaults}
                autoplay
                onCycle={next}
                className="shadow-[0_40px_120px_-40px_color-mix(in_srgb,var(--color-accent)_35%,transparent)]"
            />
            <figcaption className="flex items-center justify-between gap-4 text-sm">
                <span className="text-text-muted">
                    Playing <span className="text-text">{entry.name}</span>
                </span>
                <TransitionLink
                    href={`/transitions/${entry.slug}`}
                    className="text-accent underline-offset-4 hover:underline"
                >
                    Customize this one
                </TransitionLink>
            </figcaption>
        </figure>
    );
}
