import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { getServerDictionary } from "@/lib/i18n/getLocale";
import { SITE } from "@/lib/site";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

const linkClass =
    "rounded-control px-2 py-1.5 text-sm sm:px-3 text-text-muted transition-colors duration-(--duration-fast) hover:bg-surface hover:text-text";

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
                <Logo compact />

                <div className="flex items-center gap-1">
                    <LanguageSwitcher className="mr-1 sm:mr-2" />
                    {links.map((link) => (
                        <TransitionLink key={link.href} href={link.href} className={linkClass}>
                            {link.label}
                        </TransitionLink>
                    ))}
                    {/* On phones GitHub lives in the footer only, so the header fits. */}
                    <a href={SITE.github} target="_blank" rel="noreferrer" className={`hidden sm:inline ${linkClass}`}>
                        {nav.github}
                    </a>
                </div>
            </nav>
        </header>
    );
}
