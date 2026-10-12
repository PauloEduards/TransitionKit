import type { TransitionRefs } from "./refs";
import type { AnimationModule } from "./types";

import { draw } from "./draw";
import type { DrawOptions } from "./draw/options";

import { diagonalLine } from "./diagonal line";
import type { DiagonalLineOptions } from "./diagonal line/options";

import { multiLineH } from "./multi line horizontal";
import type { MultiLineHOptions } from "./multi line horizontal/options";

import { multiLineV } from "./multi line vertical";
import type { MultiLineVOptions } from "./multi line vertical/options";

import { diagonalSquareFill } from "./diagonalSquareFill";
import type { DiagonalSquareFillOptions } from "./diagonalSquareFill/options";

export const animations = {
    draw,
    diagonalLine,
    multiLineH,
    multiLineV,
    diagonalSquareFill,
} as const;

export type AnimationName = keyof typeof animations;

export type AnimationModules = typeof animations;

/**
 * Relação oficial:
 *
 * draw         -> DrawOptions
 * diagonalLine -> DiagonalLineOptions
 * multiLineH   -> MultiLineHOptions
 * multiLineV   -> MultiLineVOptions
 */
export type AnimationOptionsByName = {
    draw: DrawOptions;
    diagonalLine: DiagonalLineOptions;
    multiLineH: MultiLineHOptions;
    multiLineV: MultiLineVOptions;
    diagonalSquareFill: DiagonalSquareFillOptions;
};

export type AnimationOptions<
    TName extends AnimationName,
> = AnimationOptionsByName[TName];

export type AnimationExecution = {
    [TName in AnimationName]: {
        animation: TName;
        options?: AnimationOptionsByName[TName];
    };
}[AnimationName];

/**
 * Obtém o módulo mantendo a associação entre
 * o nome da animação e o módulo correspondente.
 *
 * A assertion fica isolada aqui porque o acesso
 * dinâmico por chave genérica não é representado
 * corretamente pelo TypeScript.
 */
export function getAnimation<
    TName extends AnimationName,
>(
    animation: TName,
): AnimationModules[TName] {
    return animations[
        animation
    ] as unknown as AnimationModules[TName];
}

export function resolveAnimationOptions<
    TName extends AnimationName,
>(
    animation: TName,
    options?: AnimationOptions<TName>,
): AnimationOptions<TName> {
    const animationModule = getAnimation(animation);

    return {
        ...animationModule.defaults,
        ...options,
    } as AnimationOptions<TName>;
}

export function getAnimationColorValues<
    TName extends AnimationName,
>(
    animation: TName,
    options?: AnimationOptions<TName>,
): string[] {
    const animationModule = getAnimation(animation);

    const resolvedOptions =
        resolveAnimationOptions(
            animation,
            options,
        );

    const colors: string[] = [];

    for (const control of animationModule.metadata.controls) {
        if (control.type !== "color") {
            continue;
        }

        const getValue = control.getValue as (
            options: AnimationOptions<TName>,
        ) => string | undefined;

        const value =
            getValue(resolvedOptions);

        if (value) {
            colors.push(value);
        }
    }

    return colors;
}

export function playAnimation<
    TName extends AnimationName,
>(
    animation: TName,
    refs: TransitionRefs,
    onCovered: () => void,
    options?: AnimationOptions<TName>,
): Promise<void> {
    const animationModule = getAnimation(animation);

    const play = animationModule.play as (
        refs: TransitionRefs,
        onCovered: () => void,
        options?: AnimationOptions<TName>,
    ) => Promise<void>;

    return play(
        refs,
        onCovered,
        options,
    );
}