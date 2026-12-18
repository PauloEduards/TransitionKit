"use client";

import { useEffect, useState } from "react";

import { cx } from "@/lib/cx";
import { useDictionary } from "@/lib/i18n/LocaleProvider";

type Props = { text: string; label?: string; className?: string };

export function CopyButton({ text, label, className }: Props) {
    const { copy: dict } = useDictionary();
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (state === "idle") return;
        const timeout = setTimeout(() => setState("idle"), 1600);
        return () => clearTimeout(timeout);
    }, [state]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setState("copied");
        } catch {
            setState("failed");
        }
    };

    return (
        <button
            type="button"
            onClick={copy}
            aria-live="polite"
            className={cx(
                "rounded-control border border-border px-2.5 py-1 text-xs font-medium transition-colors duration-(--duration-fast)",
                state === "copied"
                    ? "border-accent/50 text-accent"
                    : "text-text-muted hover:border-text-subtle hover:text-text",
                className,
            )}
        >
            {state === "copied" ? dict.copied : state === "failed" ? dict.failed : (label ?? dict.copy)}
        </button>
    );
}
