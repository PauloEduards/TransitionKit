"use client";

import { createContext, useContext } from "react";

import type { AnyTransition, RouterAdapter } from "./types";

export type TransitionState = "idle" | "covering" | "navigating" | "revealing";

export type NavigateFn = (
    href: string,
    transition?: AnyTransition,
    options?: object,
    origin?: { x: number; y: number },
) => void;

export type TransitionKit = {
    state: TransitionState;
    navigate: NavigateFn;
    adapter: RouterAdapter;
};

export const TransitionKitContext = createContext<TransitionKit | null>(null);

export function useTransitionKit(): TransitionKit {
    const kit = useContext(TransitionKitContext);

    if (!kit) {
        throw new Error(
            "useTransitionKit must be used inside <TransitionProvider> or <TransitionRoot>.",
        );
    }

    return kit;
}
