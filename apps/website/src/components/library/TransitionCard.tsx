"use client";

import { useId, useRef, useState } from "react";
import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";

import { PreviewStage } from "@/components/studio/PreviewStage";
import { cardPreviewOptions, categoryLabel } from "@/lib/catalog";
import { usePlayback } from "@/components/studio/playback";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { LocaleText } from "@/lib/i18n/LocaleText";
import { entryDescription } from "@/lib/i18n/transitionCopy";
import { EngineTag } from "./EngineTag";
import { EntryLink } from "./EntryLink";
import { usePreviewBudget } from "./usePreviewBudget";

type Props = {
    entry: CatalogEntry;
    /** Heading level for the card title; h3 when the card sits under a section h2. */
    heading?: "h2" | "h3";
};

export function TransitionCard({ entry, heading: Heading = "h2" }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const engineInfoId = useId();
    const locale = useLocale();
    const granted = usePreviewBudget(entry.slug, ref);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const { paused } = usePlayback();
    // The 3 budget slots keep the grid alive; a hovered/focused card also plays,
    // on top of the budget, since it marks the transition the visitor wants to see.
    const wanted = hovered || focused;
    const animate = (granted || wanted) && !paused;

    return (
        <div
            ref={ref}
            onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
        >
            <EntryLink
                slug={entry.slug}
                className="group block rounded-card focus-visible:outline-offset-4"
                aria-describedby={engineInfoId}
            >
                <PreviewStage
                    entry={entry}
                    options={cardPreviewOptions(entry)}
                    autoplay={animate}
                    startDelayMs={wanted ? 0 : undefined}
                    className="transition-colors duration-(--duration-base) group-hover:border-text-subtle"
                />
                <div className="mt-3 flex items-baseline justify-between gap-4">
                    <Heading className="font-semibold text-text">{entry.name}</Heading>
                    <span className="flex items-center gap-2">
                        <span className="text-sm text-text-subtle">{categoryLabel(entry.category)}</span>
                        <EngineTag engine={entry.engine} descriptionId={engineInfoId} align="end" />
                    </span>
                </div>
                <p className="mt-1 text-[13px] leading-5 text-text-muted">
                    <LocaleText
                        locale={locale}
                        block
                        itemClassName="line-clamp-2"
                        render={(_, id) => entryDescription(entry, id)}
                    />
                </p>
            </EntryLink>
        </div>
    );
}
