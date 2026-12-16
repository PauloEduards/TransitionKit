"use client";

import Link from "next/link";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";

import { useTransitionKit } from "./context";
import { shouldHandleClick } from "./shouldHandleClick";
import type { TransitionDefinition } from "./types";

export type TransitionLinkProps<TOptions extends object> = Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "href" | "onClick"
> & {
    href: string;
    /** Overrides the provider's default transition for this link. */
    transition?: TransitionDefinition<TOptions>;
    options?: Partial<TOptions>;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
    children?: ReactNode;
};

export function TransitionLink<TOptions extends object = Record<string, unknown>>({
    href,
    transition,
    options,
    onClick,
    children,
    ...anchorProps
}: TransitionLinkProps<TOptions>) {
    const { navigate } = useTransitionKit();

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);

        if (!shouldHandleClick(event, event.currentTarget, window.location.href)) return;

        event.preventDefault();
        // Keyboard activation fires a click with detail 0 and (0,0): there is no origin.
        const origin = event.detail > 0 ? { x: event.clientX, y: event.clientY } : undefined;
        navigate(href, transition, options, origin);
    };

    return (
        <Link href={href} prefetch onClick={handleClick} {...anchorProps}>
            {children}
        </Link>
    );
}
