import { defineMeta } from "../../meta/defineMeta";
import { SHADER_CONTROLS, SHADER_PREVIEW } from "../../meta/shaderMeta";

export default defineMeta({
    slug: "liquid",
    name: "Liquid",
    category: "organic",
    description: "Two blobs of liquid with soft, wavy edges spill out from the click and flood the screen, then drain back to it.",
    engine: "webgl",
    controls: SHADER_CONTROLS,
    previewOptions: SHADER_PREVIEW,
});
