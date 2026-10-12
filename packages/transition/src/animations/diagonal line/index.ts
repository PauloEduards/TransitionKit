import { createTransitionRefs } from "../refs";
import type { AnimationModule } from "../types";

import {
    DEFAULT_DIAGONAL_LINE_OPTIONS,
    type DiagonalLineOptions,
} from "./options";

import { playDiagonalLine } from "./play";
import { DiagonalLineSvg } from "./svg";

export const diagonalLine = {
    id: "diagonalLine",

    createRefs: createTransitionRefs,

    defaults: DEFAULT_DIAGONAL_LINE_OPTIONS,

    metadata: {
        id: "diagonalLine",
        name: "Diagonal Lines",
        category: "lines",
        description:
            "Três linhas diagonais cobrem a tela em sequência.",

        controls: [
            {
                type: "color",
                key: "color1",
                label: "Cor 1",

                getValue: (
                    options: DiagonalLineOptions,
                ) => options.color1,

                setValue: (
                    options: DiagonalLineOptions,
                    color: string,
                ) => ({
                    ...options,
                    color1: color,
                }),
            },

            {
                type: "color",
                key: "color2",
                label: "Cor 2",

                getValue: (
                    options: DiagonalLineOptions,
                ) => options.color2,

                setValue: (
                    options: DiagonalLineOptions,
                    color: string,
                ) => ({
                    ...options,
                    color2: color,
                }),
            },

            {
                type: "color",
                key: "color3",
                label: "Cor 3",

                getValue: (
                    options: DiagonalLineOptions,
                ) => options.color3,

                setValue: (
                    options: DiagonalLineOptions,
                    color: string,
                ) => ({
                    ...options,
                    color3: color,
                }),
            },

            {
                type: "number",
                key: "angle",
                label: "Ângulo",
                min: 0,
                max: 180,
                rangeMax: 180,

                getValue: (
                    options: DiagonalLineOptions,
                ) => options.angle,

                setValue: (
                    options: DiagonalLineOptions,
                    angle: number,
                ) => ({
                    ...options,
                    angle,
                }),
            },
        ],
    },

    play: playDiagonalLine,

    Svg: DiagonalLineSvg,
} satisfies AnimationModule<
    DiagonalLineOptions,
    "diagonalLine"
>;