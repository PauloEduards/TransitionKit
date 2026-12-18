import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { getServerDictionary } from "@/lib/i18n/getLocale";
import { SITE } from "@/lib/site";

/** TK monogram; same paths as public/transition-kit-monograma-tk.svg, filled with the text color. */
function Monogram({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 661 325" aria-hidden="true" focusable="false" className={className} fill="currentColor">
            <path d="M 332 173 L 367 207 L 485 314 L 595 314 L 441 174 L 565 78 L 443 78 Z" />
            <path d="M 0 56 L 238 57 L 238 323 L 240 324 L 312 263 L 313 56 L 599 56 L 660 0 L 62 0 Z" />
        </svg>
    );
}

/** `compact`: on phones only the monogram shows; the link keeps its accessible name. */
export async function Logo({ compact = false }: { compact?: boolean }) {
    const { nav } = await getServerDictionary();

    return (
        <TransitionLink
            href="/"
            className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-text"
            aria-label={nav.homeLabel(SITE.name)}
        >
            <Monogram className="h-3.5 w-auto" />
            <span className={compact ? "hidden sm:inline" : undefined}>
                {SITE.name}
                <span className="text-accent">.</span>
            </span>
        </TransitionLink>
    );
}
