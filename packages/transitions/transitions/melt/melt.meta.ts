import { defineMeta } from "../../meta/defineMeta";
import { SHADER_CONTROLS, SHADER_PREVIEW } from "../../meta/shaderMeta";

export default defineMeta({
    slug: "melt",
    name: "Melt",
    category: "organic",
    description: "Paint melts down from the top in a sagging, dripping front until the screen is flooded, then runs off the bottom.",
    engine: "webgl",
    controls: SHADER_CONTROLS,
    previewOptions: SHADER_PREVIEW,
});
