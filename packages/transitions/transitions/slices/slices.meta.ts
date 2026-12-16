import { defineMeta } from "../../meta/defineMeta";
import { SHADER_CONTROLS, SHADER_PREVIEW } from "../../meta/shaderMeta";

export default defineMeta({
    slug: "slices",
    name: "Slices",
    category: "wipe",
    description: "Seven leaning slices drop down one after another to cover the screen, then slide away in the same order.",
    engine: "webgl",
    controls: SHADER_CONTROLS,
    previewOptions: SHADER_PREVIEW,
});
