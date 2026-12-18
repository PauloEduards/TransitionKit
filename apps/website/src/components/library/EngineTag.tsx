"use client";

import { useId } from "react";
import type { Engine } from "@transmotionkit/transitions/meta/defineMeta";

import { cx } from "@/lib/cx";
import { useDictionary } from "@/lib/i18n/LocaleProvider";

/** Engine names are product names: the same in every language. The descriptions live in the dictionaries. */
const ENGINE_LABEL: Record<Engine, "GSAP" | "WebGL"> = { gsap: "GSAP", webgl: "WebGL" };

const tints: Record<Engine, string> = {
    gsap: "border-border bg-surface",
    webgl: "border-accent/30 bg-accent/10",
};

type Props = {
    engine: Engine;
    /** Puts the chip in the tab order. Leave off inside links: they cannot hold interactive content. */
    focusable?: boolean;
    descriptionId?: string;
    /** Which edge of the chip the tooltip lines up with, so it grows toward the free space. */
    align?: "start" | "end";
};

export function EngineTag({ engine, focusable = false, descriptionId, align = "start" }: Props) {
    const generatedId = useId();
    const id = descriptionId ?? generatedId;
    const label = ENGINE_LABEL[engine];
    const description = useDictionary().engine[engine];

    return (
        // Named group: the card link is already a `group`, and hovering the card must not open this.
        <span className="group/tag relative inline-flex">
            <span
                tabIndex={focusable ? 0 : undefined}
                aria-describedby={focusable ? id : undefined}
                className={cx("rounded-pill border px-2 py-0.5 text-xs leading-4 text-text-muted", tints[engine])}
            >
                {label}
            </span>
            {/* Inside a link (not focusable), aria-hidden keeps the text out of the link's accessible
                name even while hovered; the link's aria-describedby still reads it. The padding (not
                margin) bridges the gap so the pointer can move onto the tooltip. */}
            <span
                role="tooltip"
                id={id}
                aria-hidden={focusable ? undefined : true}
                className={cx(
                    "invisible absolute top-full z-20 w-64 max-w-[calc(100vw-8rem)] pt-2",
                    "group-hover/tag:visible group-focus-within/tag:visible",
                    align === "end" ? "right-0" : "left-0",
                )}
            >
                <span className="block rounded-control border border-border bg-surface-2 p-3 text-left text-xs leading-5 font-normal text-text-muted shadow-lg shadow-black/40">
                    {description}
                </span>
            </span>
        </span>
    );
}
