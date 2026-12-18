import { getServerDictionary } from "@/lib/i18n/getLocale";
import { SITE } from "@/lib/site";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { NavLinks, type NavItem } from "./NavLinks";
import { navLinkClass } from "./navStyles";

export async function SiteNav() {
    const { nav } = await getServerDictionary();
    const links: NavItem[] = [
        { href: "/transitions", label: "library" },
        { href: "/get-started/installation", label: "installation", section: "/get-started" },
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
                    <NavLinks items={links} />
                    {/* On phones GitHub lives in the footer only, so the header fits. */}
                    <a
                        href={SITE.github}
                        target="_blank"
                        rel="noreferrer"
                        className={`hidden text-text-muted hover:bg-surface hover:text-text sm:inline ${navLinkClass}`}
                    >
                        {nav.github}
                    </a>
                </div>
            </nav>
        </header>
    );
}
