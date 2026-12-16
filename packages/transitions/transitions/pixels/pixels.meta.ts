import { defineMeta } from "../../meta/defineMeta";
import { SHADER_CONTROLS, SHADER_PREVIEW } from "../../meta/shaderMeta";

export default defineMeta({
    slug: "pixels",
    name: "Pixels",
    category: "grid",
    description: "Rounded pixels grow cell by cell in a wave from the click until the grid fills the screen, then shrink away in the same order.",
    engine: "webgl",
    controls: SHADER_CONTROLS,
    previewOptions: SHADER_PREVIEW,
});
