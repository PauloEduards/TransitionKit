import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { SITE } from "@/lib/site";

export function Logo() {
    return (
        <TransitionLink
            href="/"
            className="text-[15px] font-semibold tracking-tight text-text"
            aria-label={`${SITE.name} home`}
        >
            {SITE.name}
            <span className="text-accent">.</span>
        </TransitionLink>
    );
}
