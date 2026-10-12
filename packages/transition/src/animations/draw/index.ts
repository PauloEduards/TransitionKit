import { createTransitionRefs } from "../refs";
import type { AnimationModule } from "../types";

import {
    DEFAULT_DRAW_OPTIONS,
    type DrawOptions,
} from "./options";

import { playDraw } from "./play";
import { DrawSvg } from "./svg";

export const draw = {
    id: "draw",

    createRefs: createTransitionRefs,

    defaults: DEFAULT_DRAW_OPTIONS,

    metadata: {
        id: "draw",
        name: "Draw",
        category: "draw",
        description:
            "Uma linha percorre a tela e cria a transição progressivamente.",

        controls: [
            {
                type: "color",
                key: "color",
                label: "Cor",

                getValue: (options: DrawOptions) =>
                    options.color,

                setValue: (
                    options: DrawOptions,
                    color: string,
                ) => ({
                    ...options,
                    color,
                }),
            },
        ],
    },

    play: playDraw,

    Svg: DrawSvg,
} satisfies AnimationModule<DrawOptions, "draw">;