type BaseControl = {
    /** Option path; dots index into arrays (`"colors.0"`). */
    key: string;
    label: string;
};

export type ColorControl = BaseControl & { type: "color" };

export type NumberControl = BaseControl & {
    type: "number";
    /** Slider range. */
    min: number;
    max: number;
    step: number;
    /** Lowest value accepted when typed by hand, below the slider's `min`. Default: `min`. */
    inputMin?: number;
    /** Note shown in a card behind a "!" button next to the field. */
    hint?: string;
};

export type SelectControl = BaseControl & {
    type: "select";
    options: readonly { label: string; value: string }[];
};

export type ToggleControl = BaseControl & { type: "toggle" };

export type Control = ColorControl | NumberControl | SelectControl | ToggleControl;

/** What draws the frames: DOM/SVG elements or a WebGL shader. */
export type Engine = "gsap" | "webgl";

/** Site-only description of a transition. Never shipped to users. */
export type TransitionMeta = {
    slug: string;
    name: string;
    category: string;
    description: string;
    engine: Engine;
    controls: Control[];
    /** Site only: merged over `defaults` in the studio and previews. */
    previewOptions?: Record<string, unknown>;
    /**
     * Budget rules this transition is allowed to break, with the reason in a
     * comment next to it. Reviewed explicitly; keep empty whenever possible.
     */
    budgetExceptions?: ("strokeWidth" | "elementCount")[];
};

export function defineMeta(meta: TransitionMeta): TransitionMeta {
    return meta;
}
