"use client";

import { TransitionCard } from "@/components/library/TransitionCard";
import { PreviewStage } from "@/components/studio/PreviewStage";
import { Button } from "@/components/ui/Button";
import { catalog, previewDefaults } from "@/lib/catalog";
import { useDictionary } from "@/lib/i18n/LocaleProvider";

const featured = catalog.slice(0, 3);
const teased = catalog.slice(3, 6);

// Fewer teased cards on narrow screens, so the row still reads as one row.
const teaseVisibility = ["", "hidden sm:block", "hidden lg:block"];

/** A taste of the library: three live cards, three more fading out behind a call to action. */
export function LibraryPreview() {
    const { home } = useDictionary();

    return (
        <section aria-labelledby="library-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="border-t border-border/60 pt-14">
                <div className="flex items-end justify-between gap-4">
                    <div className="space-y-2">
                        <h2 id="library-heading" className="text-2xl font-semibold tracking-tight text-text">
                            {home.libraryHeading}
                        </h2>
                        <p className="text-sm text-text-muted">
                            {home.libraryIntro}
                        </p>
                    </div>
                    <span className="hidden text-sm text-text-subtle sm:block">{catalog.length} {home.transitionsWord}</span>
                </div>

                <ul className="mt-8 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                    {featured.map((entry) => (
                        <li key={entry.slug}>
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
                            <li key={entry.slug} className={teaseVisibility[index]}>
                                <PreviewStage entry={entry} options={previewDefaults(entry)} autoplay={false} />
                                <p className="mt-3 font-semibold text-text">{entry.name}</p>
                            </li>
                        ))}
                    </ul>

                    <div className="absolute inset-0 flex items-center justify-center">
                        <Button href="/transitions" variant="secondary" className="shadow-lg backdrop-blur-sm">
                            {home.browseFull}
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
