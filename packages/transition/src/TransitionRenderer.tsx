"use client";

import { useEffect, useMemo } from "react";

import { useTransition } from "./useTransition";
import {
    animations,
    playAnimation,
} from "./animations/animations";
import { createTransitionRefs } from "./animations/refs";

import "./transition.css";

export function TransitionRenderer() {
    const {
        currentTransition: transitionRequest,
        transitionState,
        finishTransition,
        continueTransition,
    } = useTransition();

    const currentAnimation = useMemo(
        () => transitionRequest
            ? animations[transitionRequest.animation]
            : animations.draw,
        [transitionRequest]
    );

    const refs = useMemo(
        () => createTransitionRefs(),
        []
    );

    useEffect(() => {
        if (!transitionRequest) return;

        refs.origin.x = transitionRequest.origin.x;
        refs.origin.y = transitionRequest.origin.y;
    }, [transitionRequest, refs]);

    useEffect(() => {
        if (transitionState !== "animating" || !transitionRequest) return;

        const run = async () => {
            await playAnimation(
                transitionRequest.animation,
                refs,
                continueTransition,
                transitionRequest.options,
            );

            finishTransition();
        };

        void run();
    }, [
        transitionState,
        transitionRequest,
        refs,
        continueTransition,
        finishTransition,
    ]);

    const Svg = currentAnimation.Svg;

    return (
        <div
            className="transition-overlay"
            aria-hidden="true"
        >
            <Svg refs={refs} />
        </div>
    );
}
