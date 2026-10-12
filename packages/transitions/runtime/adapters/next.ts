"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

import type { RouterAdapter } from "../types";

function afterTwoFrames(callback: () => void) {
    requestAnimationFrame(() => requestAnimationFrame(callback));
}

// ~5s at 60fps — past the runtime's readyTimeout, which reveals anyway.
const MAX_SEARCH_FRAMES = 300;

/** Resolves once the browser URL shows `search` on the current pathname. */
function waitForSearch(search: string, resolve: () => void) {
    let frames = 0;
    const check = () => {
        if (window.location.search === search) afterTwoFrames(resolve);
        else if (++frames < MAX_SEARCH_FRAMES) requestAnimationFrame(check);
    };
    check();
}

/**
 * Next.js App Router adapter. The only runtime file that knows about Next.
 * Search params are read from `location` on demand: `useSearchParams` would
 * opt every prerendered page into client-side rendering.
 */
export function useNextAdapter(): RouterAdapter {
    const router = useRouter();
    const pathname = usePathname();

    const pathnameRef = useRef(pathname);
    // Resolves on the first pathname change after navigating. Any change counts,
    // so redirects and trailing-slash rewrites never stall the cover.
    const pending = useRef<{ from: string; resolve: () => void } | null>(null);

    useEffect(() => {
        pathnameRef.current = pathname;

        const waiting = pending.current;
        if (waiting && waiting.from !== pathname) {
            pending.current = null;
            afterTwoFrames(waiting.resolve);
        }
    }, [pathname]);

    return useMemo<RouterAdapter>(
        () => ({
            navigate: (href) => router.push(href),
            waitForReady: (href) =>
                new Promise<void>((resolve) => {
                    const target = new URL(href, window.location.href);

                    if (target.pathname === pathnameRef.current) {
                        waitForSearch(target.search, resolve);
                    } else {
                        pending.current = { from: pathnameRef.current, resolve };
                    }
                }),
            currentHref: () => window.location.href,
        }),
        [router],
    );
}
