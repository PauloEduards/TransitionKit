import { defineMeta } from "../../meta/defineMeta";

export default defineMeta({
    slug: "diagonal-wipe",
    name: "Diagonal Wipe",
    category: "wipe",
    description: "Three angled bands sweep in one after another, then the stack slices away along the same angle.",
    engine: "gsap",
    controls: [
        { key: "colors.0", type: "color", label: "Color 1" },
        { key: "colors.1", type: "color", label: "Color 2" },
        { key: "colors.2", type: "color", label: "Color 3" },
        { key: "angle", type: "number", label: "Angle", min: 0, max: 180, step: 1 },
        { key: "duration", type: "number", label: "Duration", min: 0.4, max: 2, step: 0.05 },
    ],
});
