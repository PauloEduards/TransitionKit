import type { ComponentType } from "react";

import type { TransitionRefs } from "./animations/refs";

import {
    backgroundAnimations,
    type BackgroundAnimationName,
} from "./animations/backgroundAnimations";

type BackgroundAnimationSvgProps = {
    animation: BackgroundAnimationName;
    refs: TransitionRefs;
    options?: unknown;
};

export function BackgroundAnimationSvg({
    animation,
    refs,
    options,
}: BackgroundAnimationSvgProps) {
    const Svg = backgroundAnimations[
        animation
    ].Svg as ComponentType<{
        refs: TransitionRefs;
        options?: unknown;
        preview?: boolean;
    }>;

    return (
        <Svg
            refs={refs}
            options={options}
        />
    );
}