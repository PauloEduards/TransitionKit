"use client";

import { usePathname } from "next/navigation";
import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { cx } from "@/lib/cx";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { LocaleText } from "@/lib/i18n/LocaleText";

export const navLinkClass =
    "rounded-control px-2 py-1.5 text-sm sm:px-3 transition-colors duration-(--duration-fast)";

const idle = "text-text-muted hover:bg-surface hover:text-text";
const current = "bg-accent/10 text-accent";

export type NavItem = {
    href: string;
    /** Key of the label in the `nav` dictionary. */
    label: keyof Pick<Dictionary["nav"], "library" | "installation">;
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
    const locale = useLocale();

    return items.map((item) => {
        const active = isCurrent(pathname, item.section ?? item.href);
        return (
            <TransitionLink
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cx(navLinkClass, active ? current : idle)}
            >
                <LocaleText locale={locale} align="center" render={(d) => d.nav[item.label]} />
            </TransitionLink>
        );
    });
}
