import type { ComponentType } from "react";

import type { TransitionRefs } from "./animations/refs";

import {
    animations,
    type AnimationName,
    type AnimationOptions,
} from "./animations/animations";

import type { AnimationSvgProps } from "./animations/types";

interface AnimationSvgPropsFor<
    TName extends AnimationName,
> {
    animation: TName;
    refs: TransitionRefs;
    preview?: boolean;
    options?: AnimationOptions<TName>;
}

export function AnimationSvg<
    TName extends AnimationName,
>({
    animation,
    refs,
    preview,
    options,
}: AnimationSvgPropsFor<TName>) {
    const Svg = animations[
        animation
    ].Svg as unknown as ComponentType<
        AnimationSvgProps<
            AnimationOptions<TName>
        >
    >;

    return (
        <Svg
            refs={refs}
            preview={preview}
            options={options}
        />
    );
}