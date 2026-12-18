"use client";

import { useMemo, useState } from "react";

import { PlaybackToggle } from "@/components/studio/PlaybackToggle";
import { catalog, categories, categoryLabel } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { useDictionary, useLocale } from "@/lib/i18n/LocaleProvider";
import { LocaleText } from "@/lib/i18n/LocaleText";
import { entryDescription } from "@/lib/i18n/transitionCopy";
import { TransitionCard } from "./TransitionCard";

const ALL = "all";

export function LibraryGrid() {
    const [category, setCategory] = useState(ALL);
    const [query, setQuery] = useState("");
    const locale = useLocale();
    const { library } = useDictionary();

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();
        return catalog.filter(
            (entry) =>
                (category === ALL || entry.category === category) &&
                (!q || entry.name.toLowerCase().includes(q) || entryDescription(entry, locale).toLowerCase().includes(q)),
        );
    }, [category, query, locale]);

    const chips = [
        { value: ALL, label: <LocaleText locale={locale} align="center" render={(d) => d.library.all} /> },
        ...categories.map((c) => ({ value: c, label: <>{categoryLabel(c)}</> })),
    ];

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div role="group" aria-label={library.filterLabel} className="flex flex-wrap gap-2">
                    {chips.map((chip) => {
                        const selected = chip.value === category;
                        return (
                            <button
                                key={chip.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setCategory(chip.value)}
                                className={cx(
                                    "rounded-control border px-3.5 py-1.5 text-sm transition-colors duration-(--duration-fast)",
                                    selected
                                        ? "border-accent/60 bg-accent/10 text-text"
                                        : "border-border text-text-muted hover:border-text-subtle hover:text-text",
                                )}
                            >
                                {chip.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center gap-2">
                    <PlaybackToggle />
                    <input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={library.search}
                        aria-label={library.search}
                        className="h-10 w-full rounded-card border border-border bg-surface/50 px-4 text-sm text-text outline-none placeholder:text-text-subtle focus:border-accent/60 sm:w-64"
                    />
                </div>
            </div>

            {results.length === 0 ? (
                <div className="rounded-card border border-dashed border-border px-6 py-16 text-center">
                    <p className="text-text">{library.noResults}</p>
                    <button
                        type="button"
                        onClick={() => {
                            setQuery("");
                            setCategory(ALL);
                        }}
                        className="mt-3 text-sm text-accent underline-offset-4 hover:underline"
                    >
                        {library.clearFilters}
                    </button>
                </div>
            ) : (
                <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((entry) => (
                        <li key={entry.slug}>
                            <TransitionCard entry={entry} />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
