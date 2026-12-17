"use client";

import type { ReactNode } from "react";
import { TransitionProvider } from "@transmotionkit/transitions/runtime/TransitionProvider";
import draw from "@transmotionkit/transitions/transitions/draw/Draw";

/** Client boundary: transition definitions hold functions and can't cross from server components. */
export function SiteTransitions({ children }: { children: ReactNode }) {
    return <TransitionProvider transition={draw}>{children}</TransitionProvider>;
}
