export type MultiLineVOptions = {
    color1?: string;
    color2?: string;
    color3?: string;

    quantity?: number;

    direction?: "top" | "bottom";

    staggerEntry?:
        | "start"
        | "end"
        | "random"
        | "edges"
        | "center";

    staggerExit?:
        | "start"
        | "end"
        | "random"
        | "edges"
        | "center";

    returnTrip?: boolean;
};

export const DEFAULT_MULTI_LINE_V_OPTIONS: Required<MultiLineVOptions> = {
    color1: "#009BCA",
    color2: "#8B5CF6",
    color3: "#9A031E",

    quantity: 21,

    direction: "bottom",

    staggerEntry: "start",

    staggerExit: "start",

    returnTrip: false,
};