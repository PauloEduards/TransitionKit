import { createTransitionRefs } from "../refs";
import type { AnimationModule } from "../types";

import {
    DEFAULT_DIAGONAL_SQUARE_FILL_OPTIONS,
    type DiagonalSquareFillOptions,
} from "./options";

import { playDiagonalSquareFill } from "./play";
import { DiagonalSquareFillSvg } from "./svg";

export const diagonalSquareFill = {
    id: "diagonalSquareFill",

    createRefs: createTransitionRefs,

    defaults:
        DEFAULT_DIAGONAL_SQUARE_FILL_OPTIONS,

    metadata: {
        id: "diagonalSquareFill",
        name: "Diagonal Square Fill",
        category: "multi-lines",

        description:
            "Uma grade de quadrados preenche a tela progressivamente em uma onda diagonal.",

        controls: [
            {
                type: "color",
                key: "color",
                label: "Color",

                getValue: (
                    options: DiagonalSquareFillOptions,
                ) => options.color,

                setValue: (
                    options: DiagonalSquareFillOptions,
                    color: string,
                ) => ({
                    ...options,
                    color,
                }),
            },

            {
                type: "number",
                key: "squareSize",
                label: "Square Size",

                min: 40,
                max: 160,
                rangeMax: 160,

                getValue: (
                    options: DiagonalSquareFillOptions,
                ) => options.squareSize,

                setValue: (
                    options: DiagonalSquareFillOptions,
                    squareSize: number,
                ) => ({
                    ...options,
                    squareSize,
                }),
            },

            {
                type: "number",
                key: "duration",
                label: "Duration",

                min: 0.1,
                max: 1,
                rangeMax: 1,

                getValue: (
                    options: DiagonalSquareFillOptions,
                ) => options.duration,

                setValue: (
                    options: DiagonalSquareFillOptions,
                    duration: number,
                ) => ({
                    ...options,
                    duration,
                }),
            },

            {
                type: "number",
                key: "stagger",
                label: "Stagger",

                min: 0,
                max: 0.15,
                rangeMax: 0.15,

                getValue: (
                    options: DiagonalSquareFillOptions,
                ) => options.stagger,

                setValue: (
                    options: DiagonalSquareFillOptions,
                    stagger: number,
                ) => ({
                    ...options,
                    stagger,
                }),
            },

            {
                type: "select",
                key: "direction",
                label: "Direction",

                options: [
                    {
                        label: "Left → Right",
                        value: "left",
                    },
                    {
                        label: "Right → Left",
                        value: "right",
                    },
                ],

                getValue: (
                    options: DiagonalSquareFillOptions,
                ) => options.direction,

                setValue: (
                    options: DiagonalSquareFillOptions,
                    direction: string,
                ) => ({
                    ...options,
                    direction:
                        direction as DiagonalSquareFillOptions["direction"],
                }),
            },

            {
                type: "select",
                key: "exitMode",
                label: "Exit Mode",

                options: [
                    {
                        label: "Same Direction",
                        value: "same",
                    },
                    {
                        label: "Reverse",
                        value: "reverse",
                    },
                ],

                getValue: (
                    options: DiagonalSquareFillOptions,
                ) => options.exitMode,

                setValue: (
                    options: DiagonalSquareFillOptions,
                    exitMode: string,
                ) => ({
                    ...options,
                    exitMode:
                        exitMode as DiagonalSquareFillOptions["exitMode"],
                }),
            },
        ],
    },

    play: playDiagonalSquareFill,

    Svg: DiagonalSquareFillSvg,
} satisfies AnimationModule<
    DiagonalSquareFillOptions,
    "diagonalSquareFill"
>;