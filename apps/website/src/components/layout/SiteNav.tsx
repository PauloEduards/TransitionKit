import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { SITE } from "@/lib/site";
import { Logo } from "./Logo";

const links = [
    { href: "/transitions", label: "Library" },
    { href: "/get-started/installation", label: "Installation" },
];

const linkClass =
    "rounded-pill px-3 py-1.5 text-sm text-text-muted transition-colors duration-(--duration-fast) hover:bg-surface hover:text-text";

export function SiteNav() {
    return (
        <header className="sticky top-0 z-40 border-b border-border/60 bg-bg/80 backdrop-blur-md">
            <nav
                aria-label="Main"
                className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
            >
                <Logo />

                <div className="flex items-center gap-1">
                    {links.map((link) => (
                        <TransitionLink key={link.href} href={link.href} className={linkClass}>
                            {link.label}
                        </TransitionLink>
                    ))}
                    <a href={SITE.github} target="_blank" rel="noreferrer" className={linkClass}>
                        GitHub
                    </a>
                </div>
            </nav>
        </header>
    );
}
