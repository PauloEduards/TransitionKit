"use client";

import type { ReactNode } from "react";
import { TransitionProvider } from "@transmotionkit/transitions/runtime/TransitionProvider";
import pixels from "@transmotionkit/transitions/transitions/pixels/Pixels";

/** Client boundary: transition definitions hold functions and can't cross from server components. */
export function SiteTransitions({ children }: { children: ReactNode }) {
    return <TransitionProvider transition={pixels}>{children}</TransitionProvider>;
}
