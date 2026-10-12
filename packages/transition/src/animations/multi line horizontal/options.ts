export type MultiLineHOptions = {
    color1?: string;
    color2?: string;
    color3?: string;

    quantity?: number;

    direction?: "left" | "right";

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

export const DEFAULT_MULTI_LINE_H_OPTIONS: Required<MultiLineHOptions> = {
    color1: "#009BCA",
    color2: "#8B5CF6",
    color3: "#9A031E",

    quantity: 21,

    direction: "right",

    staggerEntry: "start",

    staggerExit: "start",

    returnTrip: false,
};