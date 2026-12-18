"use client";

import { useMemo, useState } from "react";

import { catalog, categories, categoryLabel } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { useDictionary } from "@/lib/i18n/LocaleProvider";
import { EntryLink } from "./EntryLink";

export function LibrarySidebar({ current }: { current: string }) {
    const [query, setQuery] = useState("");
    const { library } = useDictionary();

    const groups = useMemo(() => {
        const q = query.trim().toLowerCase();
        return categories
            .map((category) => ({
                category,
                items: catalog.filter(
                    (entry) =>
                        entry.category === category &&
                        (!q || entry.name.toLowerCase().includes(q) || entry.category.includes(q)),
                ),
            }))
            .filter((group) => group.items.length > 0);
    }, [query]);

    return (
        <aside className="sticky top-24 flex max-h-[calc(100dvh-7rem)] flex-col gap-4">
            <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={library.search}
                aria-label={library.search}
                className="h-9 rounded-control border border-border bg-surface/50 px-3 text-sm text-text outline-none placeholder:text-text-subtle focus:border-accent/60"
            />

            <nav aria-label={library.sidebarLabel} className="-mx-2 flex-1 space-y-5 overflow-y-auto px-2 [scrollbar-width:none]">
                {groups.length === 0 && <p className="px-2 text-sm text-text-subtle">{library.sidebarNoMatch(query)}</p>}

                {groups.map(({ category, items }) => (
                    <div key={category}>
                        <p className="mb-1.5 px-2 text-xs font-medium text-text-subtle">{categoryLabel(category)}</p>
                        <ul className="space-y-0.5">
                            {items.map((entry) => {
                                const active = entry.slug === current;
                                return (
                                    <li key={entry.slug}>
                                        <EntryLink
                                            slug={entry.slug}
                                            aria-current={active ? "page" : undefined}
                                            className={cx(
                                                "flex items-center gap-2.5 rounded-control px-2 py-1.5 text-sm transition-colors duration-(--duration-fast)",
                                                active
                                                    ? "bg-surface text-text"
                                                    : "text-text-muted hover:bg-surface/60 hover:text-text",
                                            )}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={cx("h-1.5 w-1.5 shrink-0 rounded-pill", active ? "bg-accent" : "bg-border")}
                                            />
                                            {entry.name}
                                        </EntryLink>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>
        </aside>
    );
}
