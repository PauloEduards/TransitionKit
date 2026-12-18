import { defineMeta } from "../../meta/defineMeta";

export default defineMeta({
    slug: "square-fill",
    name: "Square Fill",
    category: "grid",
    description: "A grid of squares pops in as a wave across the screen, then dissolves from the opposite corner.",
    engine: "gsap",
    controls: [
        { key: "color", type: "color", label: "Color" },
        {
            key: "squareSize",
            type: "number",
            label: "Square size (px)",
            // The slider stops at 60; smaller squares only by typing, down to 20.
            min: 60,
            max: 320,
            step: 10,
            inputMin: 20,
            hint: "Below 60px the grid grows to thousands of squares and performance drops a lot, especially on phones. Type a smaller value only if you really need it.",
        },
        { key: "duration", type: "number", label: "Duration", min: 0.4, max: 2, step: 0.05 },
        {
            key: "from",
            type: "select",
            label: "Start from",
            options: [
                { label: "Start", value: "start" },
                { label: "End", value: "end" },
                { label: "Center", value: "center" },
                { label: "Edges", value: "edges" },
                { label: "Random", value: "random" },
            ],
        },
        {
            key: "exitMode",
            type: "select",
            label: "Exit",
            options: [
                { label: "Reverse", value: "reverse" },
                { label: "Same", value: "same" },
            ],
        },
    ],
    // Small squares are the point of the size control: down to 20px needs
    // thousands of cells, capped by MAX_CELLS in SquareFill.tsx.
    // Cost: one tween of opacity + transform per cell, no layout properties.
    budgetExceptions: ["elementCount"],
});
