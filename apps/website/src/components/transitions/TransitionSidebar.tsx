"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
    transitionCatalog,
    type CatalogAnimationName,
} from "@/data/transitionCatalog";

interface TransitionSidebarProps {
    currentAnimation: CatalogAnimationName;
}

type TransitionItem =
    (typeof transitionCatalog)[number];

const categoryLabels: Record<
    string,
    string
> = {
    draw: "Draw",
    lines: "Lines",
    circle: "Circle",
    "multi-line": "Multi Line",
};

export default function TransitionSidebar({
    currentAnimation,
}: TransitionSidebarProps) {
    const [search, setSearch] = useState("");

    const filteredAnimations =
        useMemo(() => {
            const normalizedSearch =
                search.trim().toLowerCase();

            if (!normalizedSearch) {
                return transitionCatalog;
            }

            return transitionCatalog.filter(
                (item) => {
                    const name =
                        item.metadata.name.toLowerCase();

                    const category =
                        item.metadata.category.toLowerCase();

                    return (
                        name.includes(
                            normalizedSearch,
                        ) ||
                        category.includes(
                            normalizedSearch,
                        )
                    );
                },
            );
        }, [search]);

    const groupedAnimations =
        useMemo(() => {
            const groups = new Map<
                string,
                TransitionItem[]
            >();

            for (const item of filteredAnimations) {
                const category =
                    item.metadata.category;

                const current =
                    groups.get(category) ?? [];

                current.push(item);

                groups.set(
                    category,
                    current,
                );
            }

            return Array.from(
                groups.entries(),
            );
        }, [filteredAnimations]);

    return (
        <aside className="lg:sticky lg:top-5 lg:h-[calc(100vh-2.5rem)] ">
            <div className="flex h-full min-h-[420px] flex-col overflow-hidden rounded-2xl border border-white/8 bg-zinc-900/80 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl ">
                {/* HEADER */}
                <div className="border-b border-white/8 p-4">
                    <div className="mb-3 flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-semibold text-white">
                                Transitions
                            </h2>

                            <p className="mt-0.5 text-[11px] text-zinc-500">
                                Explore animations
                            </p>
                        </div>

                        <span className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[10px] font-medium tabular-nums text-zinc-500">
                            {
                                transitionCatalog.length
                            }
                        </span>
                    </div>

                    {/* SEARCH */}
                    <div className="relative">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
                            stroke="currentColor"
                            strokeWidth="1.7"
                        >
                            <circle
                                cx="11"
                                cy="11"
                                r="6.5"
                            />

                            <path
                                d="m16 16 5 5"
                                strokeLinecap="round"
                            />
                        </svg>

                        <input
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target
                                        .value,
                                )
                            }
                            placeholder="Filter transitions..."
                            className="h-9 w-full rounded-lg border border-white/[0.08] bg-black/20 pl-9 pr-3 text-xs text-zinc-200 outline-none placeholder:text-zinc-600 transition focus:border-white/15 focus:bg-white/[0.03]"
                        />
                    </div>
                </div>

                {/* LIST */}
                <div className="min-h-0 flex-1 overflow-y-auto p-2 [scrollbar-color:rgb(63_63_70)_transparent] [scrollbar-width:thin]">
                    {groupedAnimations.length ===
                    0 ? (
                        <div className="flex min-h-32 items-center justify-center px-4 text-center text-xs text-zinc-600">
                            No transitions found.
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {groupedAnimations.map(
                                ([
                                    category,
                                    items,
                                ]) => (
                                    <div
                                        key={
                                            category
                                        }
                                    >
                                        <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
                                            {categoryLabels[
                                                category
                                            ] ??
                                                category}
                                        </p>

                                        <div className="space-y-0.5">
                                            {items.map(
                                                (
                                                    item,
                                                ) => {
                                                    const active =
                                                        item.id ===
                                                        currentAnimation;

                                                    return (
                                                        <Link
                                                            key={
                                                                item.id
                                                            }
                                                            href={`/transitions/${item.id}`}
                                                            aria-current={
                                                                active
                                                                    ? "page"
                                                                    : undefined
                                                            }
                                                            className={[
                                                                "group relative flex items-center gap-3 rounded-lg px-2.5 py-2.5 transition-all",
                                                                active
                                                                    ? "bg-white/[0.07] text-white"
                                                                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200",
                                                            ].join(
                                                                " ",
                                                            )}
                                                        >
                                                            {/* ACTIVE INDICATOR */}
                                                            <span
                                                                className={[
                                                                    "absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full transition",
                                                                    active
                                                                        ? "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.7)]"
                                                                        : "bg-transparent",
                                                                ].join(
                                                                    " ",
                                                                )}
                                                            />

                                                            <span
                                                                className={[
                                                                    "h-1.5 w-1.5 shrink-0 rounded-full transition",
                                                                    active
                                                                        ? "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                                                                        : "bg-zinc-700 group-hover:bg-zinc-500",
                                                                ].join(
                                                                    " ",
                                                                )}
                                                            />

                                                            <span className="min-w-0 flex-1 truncate text-sm">
                                                                {
                                                                    item
                                                                        .metadata
                                                                        .name
                                                                }
                                                            </span>

                                                            {active && (
                                                                <span className="text-[9px] font-medium uppercase tracking-wider text-cyan-400">
                                                                    Active
                                                                </span>
                                                            )}
                                                        </Link>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    )}
                </div>

                {/* FOOTER */}
                <div className="border-t border-white/[0.07] p-3">
                    <Link
                        href="/transitions"
                        className="flex h-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.02] text-xs font-medium text-zinc-500 transition hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-white"
                    >
                        View all transitions
                    </Link>
                </div>
            </div>
        </aside>
    );
}