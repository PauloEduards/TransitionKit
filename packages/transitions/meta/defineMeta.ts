type BaseControl = {
    /** Option path; dots index into arrays (`"colors.0"`). */
    key: string;
    label: string;
};

export type ColorControl = BaseControl & { type: "color" };

export type NumberControl = BaseControl & {
    type: "number";
    min: number;
    max: number;
    step: number;
};

export type SelectControl = BaseControl & {
    type: "select";
    options: readonly { label: string; value: string }[];
};

export type ToggleControl = BaseControl & { type: "toggle" };

export type Control = ColorControl | NumberControl | SelectControl | ToggleControl;

/** Site-only description of a transition. Never shipped to users. */
export type TransitionMeta = {
    slug: string;
    name: string;
    category: string;
    description: string;
    controls: Control[];
    /**
     * Budget rules this transition is allowed to break, with the reason in a
     * comment next to it. Reviewed explicitly; keep empty whenever possible.
     */
    budgetExceptions?: "strokeWidth"[];
};

export function defineMeta(meta: TransitionMeta): TransitionMeta {
    return meta;
}
