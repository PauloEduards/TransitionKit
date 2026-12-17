import { defineMeta } from "../../meta/defineMeta";
import { SHADER_CONTROLS, SHADER_PREVIEW } from "../../meta/shaderMeta";

export default defineMeta({
    slug: "ink",
    name: "Ink",
    category: "organic",
    description: "Ink blooms from the click in turbulent, marbled swirls until the page is soaked, then clears from the same spot.",
    engine: "webgl",
    controls: SHADER_CONTROLS,
    previewOptions: SHADER_PREVIEW,
});
