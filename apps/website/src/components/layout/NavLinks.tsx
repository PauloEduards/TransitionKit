"use client";

import { usePathname } from "next/navigation";
import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { cx } from "@/lib/cx";

export const navLinkClass =
    "rounded-control px-2 py-1.5 text-sm sm:px-3 transition-colors duration-(--duration-fast)";

const idle = "text-text-muted hover:bg-surface hover:text-text";
const current = "bg-accent/10 text-accent";

export type NavItem = {
    href: string;
    label: string;
    /** Path prefix that marks this section as current; `href` when omitted. */
    section?: string;
};

/** True for the section's own page and every page under it. */
export function isCurrent(pathname: string, section: string): boolean {
    return pathname === section || pathname.startsWith(`${section}/`);
}

/** Header links; the one for the page being viewed is lit and marked `aria-current`. */
export function NavLinks({ items }: { items: NavItem[] }) {
    const pathname = usePathname();

    return items.map((item) => {
        const active = isCurrent(pathname, item.section ?? item.href);
        return (
            <TransitionLink
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cx(navLinkClass, active ? current : idle)}
            >
                {item.label}
            </TransitionLink>
        );
    });
}
