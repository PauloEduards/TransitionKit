"use client";

import { useId, type KeyboardEvent, type ReactNode } from "react";

import { cx } from "@/lib/cx";

type Tab<T extends string> = { value: T; label: ReactNode };

type Props<T extends string> = {
    tabs: readonly Tab<T>[];
    value: T;
    onChange: (value: T) => void;
    label: string;
    size?: "sm" | "md";
    /** Prefix for tab/panel ids so panels can reference their tab. */
    idPrefix?: string;
};

export function tabIds(prefix: string, value: string) {
    return { tab: `${prefix}-tab-${value}`, panel: `${prefix}-panel-${value}` };
}

export function Tabs<T extends string>({ tabs, value, onChange, label, size = "md", idPrefix }: Props<T>) {
    const fallbackId = useId();
    const prefix = idPrefix ?? fallbackId;

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        const index = tabs.findIndex((tab) => tab.value === value);
        const next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        onChange(next.value);
        document.getElementById(tabIds(prefix, next.value).tab)?.focus();
    };

    return (
        <div
            role="tablist"
            aria-label={label}
            onKeyDown={onKeyDown}
            className="inline-flex rounded-card border border-border bg-bg/60 p-1"
        >
            {tabs.map((tab) => {
                const selected = tab.value === value;
                const ids = tabIds(prefix, tab.value);

                return (
                    <button
                        key={tab.value}
                        id={ids.tab}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-controls={ids.panel}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => onChange(tab.value)}
                        className={cx(
                            "rounded-control font-medium transition-colors duration-(--duration-fast)",
                            size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm",
                            selected ? "bg-surface-2 text-text" : "text-text-muted hover:text-text",
                        )}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}
