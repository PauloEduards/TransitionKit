"use client";

import { useCallback, useRef, useState } from "react";
import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { usePlayback } from "@/components/studio/playback";
import { PlaybackToggle } from "@/components/studio/PlaybackToggle";
import { PreviewStage } from "@/components/studio/PreviewStage";
import { useInView } from "@/components/studio/useInView";
import { catalog } from "@/lib/catalog";
import { useDictionary } from "@/lib/i18n/LocaleProvider";

/**
 * Live stage that plays every transition in turn — only while on screen and not paused.
 * On desktop it takes the studio stage's width cap and square corners.
 */
export function HeroShowcase() {
    const ref = useRef<HTMLElement>(null);
    const visible = useInView(ref, 0.2);
    const { paused } = usePlayback();
    const { home } = useDictionary();
    const [index, setIndex] = useState(0);
    const entry = catalog[index % catalog.length];
    const next = useCallback(() => setIndex((i) => i + 1), []);

    return (
        <figure ref={ref} className="w-full space-y-3 lg:ml-auto lg:max-w-[max(32rem,calc((100dvh-19rem)*16/9))]">
            <PreviewStage
                entry={entry}
                options={entry.defaults}
                autoplay={visible && !paused}
                onCycle={next}
                className="shadow-[0_40px_120px_-40px_color-mix(in_srgb,var(--color-accent)_35%,transparent)] lg:rounded-none"
            />
            <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
                <span className="text-text-muted">
                    {home.playing} <span className="text-text">{entry.name}</span>
                </span>
                <span className="flex items-center gap-1">
                    <PlaybackToggle />
                    <TransitionLink
                        href={`/transitions/${entry.slug}`}
                        className="px-2 text-accent underline-offset-4 hover:underline"
                    >
                        {home.customizeThis}
                    </TransitionLink>
                </span>
            </figcaption>
        </figure>
    );
}
