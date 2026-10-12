"use client";

import gsap from "gsap";

import type { TransitionRefs } from "../refs";

import {
    DEFAULT_DIAGONAL_SQUARE_FILL_OPTIONS,
    type DiagonalSquareFillOptions,
} from "./options";

type Direction =
    | "left"
    | "right";

function getGroups(
    squares: SVGElement[],
    direction: Direction,
) {
    const groups = new Map<
        number,
        SVGElement[]
    >();

    for (const square of squares) {
        const diagonal =
            Number(
                direction === "left"
                    ? square.dataset
                          .diagonalLeft
                    : square.dataset
                          .diagonalRight,
            );

        const group =
            groups.get(diagonal) ??
            [];

        group.push(square);

        groups.set(
            diagonal,
            group,
        );
    }

    return Array.from(
        groups.entries(),
    )
        .sort(
            (a, b) =>
                a[0] - b[0],
        )
        .map(
            ([, group]) => group,
        );
}

export async function playDiagonalSquareFill(
    refs: TransitionRefs,
    onCovered: () => void,
    options: DiagonalSquareFillOptions = {},
): Promise<void> {
    const finalOptions = {
        ...DEFAULT_DIAGONAL_SQUARE_FILL_OPTIONS,
        ...options,
    };

    const squares =
        refs.lines.current as unknown as SVGElement[];

    if (!squares.length) {
        return;
    }

    gsap.killTweensOf(squares);

    gsap.set(squares, {
        opacity: 0,
    });

    /*
     * Ordem em que os quadrados entram.
     */
    const entryGroups =
        getGroups(
            squares,
            finalOptions.direction,
        );

    /*
     * A saída começa exatamente pelo
     * último grupo que entrou.
     */
    const exitGroups = [
        ...entryGroups,
    ].reverse();

    return new Promise<void>(
        (resolve) => {
            const timeline =
                gsap.timeline({
                    onComplete:
                        resolve,
                });

            /*
             * =========================
             * ENTRADA
             * =========================
             */
            entryGroups.forEach(
                (
                    group,
                    index,
                ) => {
                    const isLast =
                        index ===
                        entryGroups.length -
                            1;

                    timeline.to(
                        group,
                        {
                            opacity: 1,
                            duration:
                                finalOptions.duration,
                            ease: "power2.out",
                            stagger: 0.001,

                            onComplete:
                                isLast
                                    ? onCovered
                                    : undefined,
                        },

                        index === 0
                            ? 0
                            : `+=${finalOptions.stagger}`,
                    );
                },
            );

            /*
             * =========================
             * SAÍDA
             * =========================
             *
             * Último grupo a entrar
             * é o primeiro a sair.
             */
            exitGroups.forEach(
                (
                    group,
                    index,
                ) => {
                    timeline.to(
                        group,
                        {
                            opacity: 0,
                            duration:
                                finalOptions.duration,
                            ease: "power2.inOut",
                            stagger: 0.001,
                        },

                        index === 0
                            ? ">"
                            : `+=${finalOptions.stagger}`,
                    );
                },
            );
        },
    );
}