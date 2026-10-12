import { createTransitionRefs } from "../refs";
import type { AnimationModule } from "../types";

import {
    DEFAULT_MULTI_LINE_V_OPTIONS,
    type MultiLineVOptions,
} from "./options";

import { playMultiLineV } from "./play";
import { MultiLineVSvg } from "./svg";

export const multiLineV = {
    id: "multiLineV",

    createRefs: createTransitionRefs,

    defaults: DEFAULT_MULTI_LINE_V_OPTIONS,

    metadata: {
        id: "multiLineV",
        name: "Multi Line V",
        category: "lines",
        description:
            "Múltiplas linhas verticais cobrem a tela progressivamente.",

        controls: [
            {
                type: "color",
                key: "color1",
                label: "Cor 1",

                getValue: (
                    options: MultiLineVOptions,
                ) => options.color1,

                setValue: (
                    options: MultiLineVOptions,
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
                    options: MultiLineVOptions,
                ) => options.color2,

                setValue: (
                    options: MultiLineVOptions,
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
                    options: MultiLineVOptions,
                ) => options.color3,

                setValue: (
                    options: MultiLineVOptions,
                    color: string,
                ) => ({
                    ...options,
                    color3: color,
                }),
            },

            {
                type: "number",
                key: "quantity",
                label: "Quantidade",
                min: 1,
                max: 500,
                rangeMax: 50,

                getValue: (
                    options: MultiLineVOptions,
                ) => options.quantity,

                setValue: (
                    options: MultiLineVOptions,
                    quantity: number,
                ) => ({
                    ...options,
                    quantity,
                }),
            },

            {
                type: "select",
                key: "direction",
                label: "Direção",

                options: [
                    {
                        label: "Cima",
                        value: "top",
                    },
                    {
                        label: "Baixo",
                        value: "bottom",
                    },
                ],

                getValue: (
                    options: MultiLineVOptions,
                ) => options.direction,

                setValue: (
                    options: MultiLineVOptions,
                    direction: string,
                ) => ({
                    ...options,
                    direction:
                        direction as MultiLineVOptions["direction"],
                }),
            },

            {
                type: "select",
                key: "staggerEntry",
                label: "Stagger Entry",

                options: [
                    {
                        label: "Início",
                        value: "start",
                    },
                    {
                        label: "Fim",
                        value: "end",
                    },
                    {
                        label: "Centro",
                        value: "center",
                    },
                    {
                        label: "Extremos",
                        value: "edges",
                    },
                    {
                        label: "Aleatório",
                        value: "random",
                    },
                ],

                getValue: (
                    options: MultiLineVOptions,
                ) => options.staggerEntry,

                setValue: (
                    options: MultiLineVOptions,
                    staggerEntry: string,
                ) => ({
                    ...options,
                    staggerEntry:
                        staggerEntry as MultiLineVOptions["staggerEntry"],
                }),
            },

            {
                type: "select",
                key: "staggerExit",
                label: "Stagger Exit",

                options: [
                    {
                        label: "Início",
                        value: "start",
                    },
                    {
                        label: "Fim",
                        value: "end",
                    },
                    {
                        label: "Centro",
                        value: "center",
                    },
                    {
                        label: "Extremos",
                        value: "edges",
                    },
                    {
                        label: "Aleatório",
                        value: "random",
                    },
                ],

                getValue: (
                    options: MultiLineVOptions,
                ) => options.staggerExit,

                setValue: (
                    options: MultiLineVOptions,
                    staggerExit: string,
                ) => ({
                    ...options,
                    staggerExit:
                        staggerExit as MultiLineVOptions["staggerExit"],
                }),
            },

            {
                type: "toggle",
                key: "returnTrip",
                label: "Vai e volta",

                getValue: (
                    options: MultiLineVOptions,
                ) => options.returnTrip,

                setValue: (
                    options: MultiLineVOptions,
                    value: boolean,
                ) => ({
                    ...options,
                    returnTrip: value,
                }),
            },
        ],
    },

    play: playMultiLineV,

    Svg: MultiLineVSvg,
} satisfies AnimationModule<
    MultiLineVOptions,
    "multiLineV"
>;