"use client";

import { useRef } from "react";
import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";

import { TransitionCard } from "@/components/library/TransitionCard";
import { usePlayback } from "@/components/studio/playback";
import { PreviewStage } from "@/components/studio/PreviewStage";
import { useInView } from "@/components/studio/useInView";
import { Button } from "@/components/ui/Button";
import { cardPreviewOptions, catalog } from "@/lib/catalog";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { LocaleText } from "@/lib/i18n/LocaleText";

const featured = catalog.slice(0, 3);
const teased = catalog.slice(3, 6);

// Rows stay whole at every width: phones 3 live + 1 teased (one column),
// tablets 2 + 2, desktops 3 + 3.
const featuredVisibility = ["", "", "sm:hidden lg:block"];
const teaseVisibility = ["", "hidden sm:block", "hidden lg:block"];

/**
 * A blurred card that still animates while on screen. It skips the shared
 * preview budget: the three featured cards hold every slot, and this row is
 * only here on the home page, so it adds at most three previews.
 */
function TeasedCard({ entry, className }: { entry: CatalogEntry; className?: string }) {
    const ref = useRef<HTMLLIElement>(null);
    const visible = useInView(ref);
    const { paused } = usePlayback();

    return (
        <li ref={ref} className={className}>
            <PreviewStage entry={entry} options={cardPreviewOptions(entry)} autoplay={visible && !paused} />
            <p className="mt-3 font-semibold text-text">{entry.name}</p>
        </li>
    );
}

/** A taste of the library: three live cards, three more fading out behind a call to action. */
export function LibraryPreview() {
    const locale = useLocale();

    return (
        <section aria-labelledby="library-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="border-t border-border/60 pt-14">
                <div className="flex items-end justify-between gap-4">
                    <div className="space-y-2">
                        <h2 id="library-heading" className="text-xl font-semibold tracking-tight text-text">
                            <LocaleText locale={locale} render={(d) => d.home.libraryHeading} />
                        </h2>
                        <p className="text-[13px] leading-5 text-text-muted">
                            <LocaleText locale={locale} block render={(d) => d.home.libraryIntro} />
                        </p>
                    </div>
                    <span className="hidden items-center gap-2 rounded-control border border-accent/25 bg-accent/5 px-3 py-1 text-sm text-text-muted sm:inline-flex">
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                        <span>
                            <span className="font-semibold tabular-nums text-text">{catalog.length}</span>{" "}
                            <LocaleText locale={locale} render={(d) => d.home.transitionsWord} />
                        </span>
                    </span>
                </div>

                <ul className="mt-8 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                    {featured.map((entry, index) => (
                        <li key={entry.slug} className={featuredVisibility[index] || undefined}>
                            <TransitionCard entry={entry} heading="h3" />
                        </li>
                    ))}
                </ul>

                <div className="relative mt-6">
                    {/* Decorative: the real links live in the library. */}
                    <ul
                        aria-hidden="true"
                        className="pointer-events-none grid select-none gap-x-4 opacity-40 blur-[2px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)] sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {teased.map((entry, index) => (
                            <TeasedCard key={entry.slug} entry={entry} className={teaseVisibility[index]} />
                        ))}
                    </ul>

                    <div className="absolute inset-0 flex items-center justify-center">
                        <Button href="/transitions" variant="secondary" className="shadow-lg backdrop-blur-sm">
                            <LocaleText locale={locale} align="center" render={(d) => d.home.browseFull} />
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
