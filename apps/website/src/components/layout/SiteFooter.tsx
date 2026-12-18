import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { getServerDictionary } from "@/lib/i18n/getLocale";
import { SITE } from "@/lib/site";
import { Logo } from "./Logo";

export async function SiteFooter() {
    const { meta, footer } = await getServerDictionary();

    return (
        <footer className="border-t border-border/60">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                <div className="space-y-1">
                    <Logo />
                    <p className="text-sm text-text-subtle">{meta.tagline}</p>
                </div>

                <nav aria-label={footer.label} className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-muted">
                    <TransitionLink href="/transitions" className="hover:text-text">
                        {footer.library}
                    </TransitionLink>
                    <TransitionLink href="/get-started/installation" className="hover:text-text">
                        {footer.installation}
                    </TransitionLink>
                    <a href={SITE.github} target="_blank" rel="noreferrer" className="hover:text-text">
                        {footer.source}
                    </a>
                </nav>
            </div>
        </footer>
    );
}
