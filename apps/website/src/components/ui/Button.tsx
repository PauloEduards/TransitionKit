import type { ButtonHTMLAttributes, ReactNode } from "react";
import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md";

type Props = {
    variant?: Variant;
    size?: Size;
    /** Internal paths run a page transition; http(s) links open normally. */
    href?: string;
    className?: string;
    children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

const base =
    "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap " +
    "transition-[background-color,border-color,color,transform] duration-(--duration-fast) ease-(--ease-out) " +
    "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
    primary: "bg-accent text-accent-ink hover:bg-accent/85",
    secondary: "border border-border bg-surface/60 text-text hover:border-text-subtle hover:bg-surface",
    ghost: "text-text-muted hover:bg-surface hover:text-text",
};

const sizes: Record<Size, string> = {
    sm: "h-8 rounded-control px-3.5 text-xs",
    md: "h-11 rounded-card px-5 text-sm",
};

export function Button({ variant = "primary", size = "md", href, className, children, ...buttonProps }: Props) {
    const classes = cx(base, variants[variant], sizes[size], className);

    if (href && /^https?:\/\//.test(href)) {
        return (
            <a href={href} target="_blank" rel="noreferrer" className={classes}>
                {children}
            </a>
        );
    }

    if (href) {
        return (
            <TransitionLink href={href} className={classes}>
                {children}
            </TransitionLink>
        );
    }

    return (
        <button type="button" className={classes} {...buttonProps}>
            {children}
        </button>
    );
}
