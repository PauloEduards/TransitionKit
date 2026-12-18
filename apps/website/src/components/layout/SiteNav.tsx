import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { getServerDictionary } from "@/lib/i18n/getLocale";
import { SITE } from "@/lib/site";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

const linkClass =
    "rounded-pill px-3 py-1.5 text-sm text-text-muted transition-colors duration-(--duration-fast) hover:bg-surface hover:text-text";

export async function SiteNav() {
    const { nav } = await getServerDictionary();
    const links = [
        { href: "/transitions", label: nav.library },
        { href: "/get-started/installation", label: nav.installation },
    ];

    return (
        <header className="sticky top-0 z-40 border-b border-border/60 bg-bg/80 backdrop-blur-md">
            <nav
                aria-label={nav.mainLabel}
                className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
            >
                <Logo />

                <div className="flex items-center gap-1">
                    <LanguageSwitcher className="mr-2" />
                    {links.map((link) => (
                        <TransitionLink key={link.href} href={link.href} className={linkClass}>
                            {link.label}
                        </TransitionLink>
                    ))}
                    <a href={SITE.github} target="_blank" rel="noreferrer" className={linkClass}>
                        {nav.github}
                    </a>
                </div>
            </nav>
        </header>
    );
}
