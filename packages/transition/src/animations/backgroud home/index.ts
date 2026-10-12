import { createTransitionRefs } from "../refs";
import type { AnimationModule } from "../types";

import {
    DEFAULT_AMBIENT_LINES_OPTIONS,
    type AmbientLinesOptions,
} from "./options";

import {
    playAmbientLines,
    stopAmbientLines,
} from "./play";

import { AmbientLinesSvg } from "./svg";

export const ambientLines = {
    id: "ambientLines",

    createRefs: createTransitionRefs,

    defaults: DEFAULT_AMBIENT_LINES_OPTIONS,

    metadata: {
        id: "ambientLines",
        name: "Ambient Lines",
        category: "background",
        description:
            "Linhas orgânicas e fluidas se movimentam suavemente em loop contínuo.",
        controls: [],
    },

    play: playAmbientLines,

    Svg: AmbientLinesSvg,
} satisfies AnimationModule<
    AmbientLinesOptions,
    "ambientLines"
>;

export {
    stopAmbientLines,
};