"use client";

import { createContext, useState } from "react";
import { useRouter } from "next/navigation";

import type {
    TransitionRequest,
    TransitionState,
} from "./transitionTypes";

interface TransitionContextType {
    transitionState: TransitionState;
    currentTransition: TransitionRequest | null;

    navigate: (transition: TransitionRequest) => void;

    continueTransition: () => void;
    finishTransition: () => void;
}

export const TransitionContext =
    createContext<TransitionContextType | null>(null);

export function TransitionProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();

    const [transitionState, setTransitionState] =
        useState<TransitionState>("idle");

    const [currentTransition, setCurrentTransition] =
        useState<TransitionRequest | null>(null);

    const navigate = (
        transition: TransitionRequest,
    ) => {
        if (transitionState !== "idle") return;

        setCurrentTransition(transition);
        setTransitionState("animating");
    };

    const continueTransition = () => {
        if (!currentTransition) return;

        router.push(currentTransition.href);

        window.scrollTo({
            top: 0,
            behavior: "auto",
        });

        setTransitionState("routing");
    };

    const finishTransition = () => {
        setCurrentTransition(null);
        setTransitionState("idle");
    };

    return (
        <TransitionContext.Provider
            value={{
                transitionState,
                currentTransition,

                navigate,
                continueTransition,
                finishTransition,
            }}
        >
            {children}
        </TransitionContext.Provider>
    );
}
