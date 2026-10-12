import { createTransitionRefs } from "../refs";
import type { AnimationModule } from "../types";

import {
  DEFAULT_MULTI_LINE_H_OPTIONS,
  type MultiLineHOptions,
} from "./options";

import { playMultiLineH } from "./play";
import { MultiLineHSvg } from "./svg";

export const multiLineH = {
  id: "multiLineH",

  createRefs: createTransitionRefs,

  defaults: DEFAULT_MULTI_LINE_H_OPTIONS,

  metadata: {
    id: "multiLineH",
    name: "Multi Line H",
    category: "lines",
    description: "Múltiplas linhas horizontais cobrem a tela progressivamente.",

    controls: [
      {
        type: "color",
        key: "color1",
        label: "Cor 1",

        getValue: (options: MultiLineHOptions) => options.color1,

        setValue: (options: MultiLineHOptions, color: string) => ({
          ...options,
          color1: color,
        }),
      },

      {
        type: "color",
        key: "color2",
        label: "Cor 2",

        getValue: (options: MultiLineHOptions) => options.color2,

        setValue: (options: MultiLineHOptions, color: string) => ({
          ...options,
          color2: color,
        }),
      },

      {
        type: "color",
        key: "color3",
        label: "Cor 3",

        getValue: (options: MultiLineHOptions) => options.color3,

        setValue: (options: MultiLineHOptions, color: string) => ({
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

        getValue: (options: MultiLineHOptions) => options.quantity,

        setValue: (options: MultiLineHOptions, quantity: number) => ({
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
            label: "Esquerda",
            value: "left",
          },
          {
            label: "Direita",
            value: "right",
          },
        ],

        getValue: (options: MultiLineHOptions) => options.direction,

        setValue: (options: MultiLineHOptions, direction: string) => ({
          ...options,
          direction: direction as MultiLineHOptions["direction"],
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

        getValue: (options: MultiLineHOptions) => options.staggerEntry,

        setValue: (options: MultiLineHOptions, staggerEntry: string) => ({
          ...options,
          staggerEntry: staggerEntry as MultiLineHOptions["staggerEntry"],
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

        getValue: (options: MultiLineHOptions) => options.staggerExit,

        setValue: (options: MultiLineHOptions, staggerExit: string) => ({
          ...options,
          staggerExit: staggerExit as MultiLineHOptions["staggerExit"],
        }),

        // Substituído logo abaixo.
      },
      {
        type: "toggle",
        key: "returnTrip",
        label: "Vai e volta",

        getValue: (options: MultiLineHOptions) => options.returnTrip,

        setValue: (options: MultiLineHOptions, value: boolean) => ({
          ...options,
          returnTrip: value,
        }),
      },
    ],
  },

  play: playMultiLineH,

  Svg: MultiLineHSvg,
} satisfies AnimationModule<MultiLineHOptions, "multiLineH">;
