import type { Control } from "./defineMeta";

/** Studio controls shared by every WebGL shader transition. Site only. */
export const SHADER_CONTROLS: Control[] = [
    {
        key: "fill",
        type: "select",
        label: "Fill",
        options: [
            { label: "Color", value: "color" },
            { label: "Photo", value: "image" },
        ],
    },
    { key: "colors.0", type: "color", label: "Color 1" },
    { key: "colors.1", type: "color", label: "Color 2" },
    { key: "duration", type: "number", label: "Duration", min: 0.4, max: 1.25, step: 0.05 },
    { key: "layerDelay", type: "number", label: "Layer delay", min: 0, max: 0.6, step: 0.05 },
    { key: "softness", type: "number", label: "Softness", min: 0, max: 2, step: 0.1 },
];

/** Photo used by the site previews when Fill is set to Photo. */
export const SHADER_PREVIEW = { image: "/media/tk-cover.jpg" };
