"use client";

import Link from "next/link";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { useTransitionKit } from "@transmotionkit/transitions/runtime/context";
import { shouldHandleClick } from "@transmotionkit/transitions/runtime/shouldHandleClick";

import { findEntry, previewDefaults } from "@/lib/catalog";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick"> & {
    /** Plain string so server components can render this link too. */
    slug: string;
    children?: ReactNode;
};

/**
 * Link to a transition's page that navigates with that same transition,
 * so picking one in the library shows it for real.
 */
export function EntryLink({ slug, children, onPointerEnter, onFocus, ...anchorProps }: Props) {
    const { navigate } = useTransitionKit();
    const href = `/transitions/${slug}`;
    const entry = findEntry(slug);
    // Warms the transition's chunk before the click; repeated imports are cached.
    const preload = () => void entry?.load().catch(() => {});

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (!shouldHandleClick(event, event.currentTarget, window.location.href)) return;

        event.preventDefault();
        // Keyboard activation fires a click with detail 0 and (0,0): there is no origin.
        const origin = event.detail > 0 ? { x: event.clientX, y: event.clientY } : undefined;

        if (!entry) {
            navigate(href, undefined, undefined, origin);
            return;
        }

        entry.load().then(
            (module) => navigate(href, module.default, previewDefaults(entry), origin),
            // The site's default transition still gets the visitor there.
            () => navigate(href, undefined, undefined, origin),
        );
    };

    return (
        <Link
            href={href}
            prefetch
            onClick={handleClick}
            onPointerEnter={(event) => {
                preload();
                onPointerEnter?.(event);
            }}
            onFocus={(event) => {
                preload();
                onFocus?.(event);
            }}
            {...anchorProps}
        >
            {children}
        </Link>
    );
}
