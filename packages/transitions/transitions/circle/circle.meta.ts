import { defineMeta } from "../../meta/defineMeta";

export default defineMeta({
    slug: "circle",
    name: "Circle",
    category: "shape",
    description: "Rimmed disks swell from the center one after another, then a circular mask opens through them and reveals the page.",
    engine: "gsap",
    controls: [
        { key: "colors.0", type: "color", label: "Color 1" },
        { key: "colors.1", type: "color", label: "Color 2" },
        { key: "colors.2", type: "color", label: "Color 3" },
        { key: "ringColor", type: "color", label: "Rim color" },
        { key: "duration", type: "number", label: "Duration", min: 0.4, max: 2, step: 0.05 },
    ],
});
