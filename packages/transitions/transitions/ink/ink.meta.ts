import { defineMeta } from "../../meta/defineMeta";
import { SHADER_CONTROLS, SHADER_PREVIEW } from "../../meta/shaderMeta";

export default defineMeta({
    slug: "ink",
    name: "Ink",
    category: "organic",
    description: "Marbled ink blooms from the click, then clears back to it.",
    engine: "webgl",
    controls: SHADER_CONTROLS,
    previewOptions: SHADER_PREVIEW,
});
