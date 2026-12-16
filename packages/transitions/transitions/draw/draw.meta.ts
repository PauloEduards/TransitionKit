import { defineMeta } from "../../meta/defineMeta";

export default defineMeta({
    slug: "draw",
    name: "Draw",
    category: "draw",
    description: "A single brush stroke sweeps across the screen and swells until it covers the page.",
    engine: "gsap",
    controls: [
        { key: "color", type: "color", label: "Color" },
        { key: "duration", type: "number", label: "Duration", min: 0.4, max: 2, step: 0.05 },
    ],
    // Thickening one stroke is the effect itself; no transform reproduces it.
    // Cost: repaint of a single path, the same class as strokeDashoffset.
    budgetExceptions: ["strokeWidth"],
});
