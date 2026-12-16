import { defineMeta } from "../../meta/defineMeta";

const staggerOptions = [
    { label: "Start", value: "start" },
    { label: "End", value: "end" },
    { label: "Center", value: "center" },
    { label: "Edges", value: "edges" },
    { label: "Random", value: "random" },
];

export default defineMeta({
    slug: "multi-line",
    name: "Multi Line",
    category: "lines",
    description: "Stacked bars sweep across the screen in a staggered wave, horizontally or vertically.",
    engine: "gsap",
    controls: [
        { key: "colors.0", type: "color", label: "Color 1" },
        { key: "colors.1", type: "color", label: "Color 2" },
        { key: "colors.2", type: "color", label: "Color 3" },
        { key: "quantity", type: "number", label: "Quantity", min: 4, max: 40, step: 1 },
        { key: "duration", type: "number", label: "Duration", min: 0.4, max: 2, step: 0.05 },
        {
            key: "axis",
            type: "select",
            label: "Axis",
            options: [
                { label: "Horizontal", value: "x" },
                { label: "Vertical", value: "y" },
            ],
        },
        {
            key: "direction",
            type: "select",
            label: "Direction",
            options: [
                { label: "Forward", value: "forward" },
                { label: "Backward", value: "backward" },
            ],
        },
        { key: "staggerFrom", type: "select", label: "Enter from", options: staggerOptions },
        { key: "exitFrom", type: "select", label: "Exit from", options: staggerOptions },
        { key: "returnTrip", type: "toggle", label: "Return trip" },
    ],
});
