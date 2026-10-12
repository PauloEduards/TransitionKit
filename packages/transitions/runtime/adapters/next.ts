"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

import type { RouterAdapter } from "../types";

function afterTwoFrames(callback: () => void) {
    requestAnimationFrame(() => requestAnimationFrame(callback));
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
    const pending = useRef<{ pathname: string; resolve: () => void } | null>(null);

    useEffect(() => {
        pathnameRef.current = pathname;

        const waiting = pending.current;
        if (waiting && waiting.pathname === pathname) {
            pending.current = null;
            afterTwoFrames(waiting.resolve);
        }
    }, [pathname]);

    return useMemo<RouterAdapter>(
        () => ({
            navigate: (href) => router.push(href),
            waitForReady: (href) =>
                new Promise<void>((resolve) => {
                    const target = new URL(href, window.location.href).pathname;

                    if (target === pathnameRef.current) {
                        afterTwoFrames(resolve);
                    } else {
                        pending.current = { pathname: target, resolve };
                    }
                }),
            currentHref: () => window.location.href,
        }),
        [router],
    );
}
