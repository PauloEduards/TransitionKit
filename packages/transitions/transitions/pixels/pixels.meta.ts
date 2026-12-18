import { defineMeta } from "../../meta/defineMeta";
import { SHADER_CONTROLS, SHADER_PREVIEW } from "../../meta/shaderMeta";

export default defineMeta({
    slug: "pixels",
    name: "Pixels",
    category: "grid",
    description: "Rounded pixels fill the grid from the click, then shrink away.",
    engine: "webgl",
    controls: SHADER_CONTROLS,
    previewOptions: SHADER_PREVIEW,
});
