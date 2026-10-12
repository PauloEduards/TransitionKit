export type DiagonalSquareFillOptions = {
    color?: string;
    squareSize?: number;
    duration?: number;
    stagger?: number;
    direction?: "left" | "right";
    exitMode?: "same" | "reverse";
};

export const DEFAULT_DIAGONAL_SQUARE_FILL_OPTIONS: Required<DiagonalSquareFillOptions> =
    {
        color: "#009bca",
        squareSize: 200,
        duration: 0.005,
        stagger: 0.04,
        direction: "left",
        exitMode: "reverse",
    };