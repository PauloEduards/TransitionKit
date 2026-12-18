import { defineMeta } from "../../meta/defineMeta";
import { SHADER_CONTROLS, SHADER_PREVIEW } from "../../meta/shaderMeta";

export default defineMeta({
    slug: "slices",
    name: "Slices",
    category: "wipe",
    description: "Seven slanted slices drop in, then slide away.",
    engine: "webgl",
    controls: SHADER_CONTROLS,
    previewOptions: SHADER_PREVIEW,
});
