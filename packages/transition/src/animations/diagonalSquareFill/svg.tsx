"use client";

import type { TransitionRefs } from "../refs";

import {
    DEFAULT_DIAGONAL_SQUARE_FILL_OPTIONS,
    type DiagonalSquareFillOptions,
} from "./options";

type Props = {
    refs: TransitionRefs;
    preview?: boolean;
    options?: DiagonalSquareFillOptions;
};

const WIDTH = 1921;
const HEIGHT = 1035;

export function DiagonalSquareFillSvg({
    refs,
    preview = false,
    options,
}: Props) {
    const finalOptions = {
        ...DEFAULT_DIAGONAL_SQUARE_FILL_OPTIONS,
        ...options,
    };

    const size =
        finalOptions.squareSize;

    const columns =
        Math.ceil(WIDTH / size) + 2;

    const rows =
        Math.ceil(HEIGHT / size) + 2;

    const cells: Array<{
        x: number;
        y: number;
        diagonalLeft: number;
        diagonalRight: number;
    }> = [];

    for (
        let row = 0;
        row < rows;
        row++
    ) {
        for (
            let column = 0;
            column < columns;
            column++
        ) {
            cells.push({
                x:
                    -size +
                    column * size,

                y:
                    -size +
                    row * size,

                diagonalLeft:
                    row + column,

                diagonalRight:
                    row +
                    (columns -
                        1 -
                        column),
            });
        }
    }

    /*
     * Reutilizamos a coleção de linhas
     * existente no TransitionRefs.
     */
    refs.lines.current.length =
        cells.length;

    return (
        <svg
            className={
                preview
                    ? "pointer-events-none absolute inset-0 h-full w-full"
                    : "pointer-events-none fixed inset-0 h-screen w-screen"
            }
            style={
                preview
                    ? undefined
                    : {
                          zIndex: 9999,
                      }
            }
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            {cells.map(
                (
                    cell,
                    index,
                ) => (
                    <rect
                        key={index}
                        ref={(element) => {
                            if (element) {
                                refs.lines.current[
                                    index
                                ] =
                                    element as unknown as SVGLineElement;
                            }
                        }}
                        x={cell.x}
                        y={cell.y}
                        width={
                            size + 1
                        }
                        height={
                            size + 1
                        }
                        fill={
                            finalOptions.color
                        }
                        opacity={0}
                        data-diagonal-left={
                            cell.diagonalLeft
                        }
                        data-diagonal-right={
                            cell.diagonalRight
                        }
                    />
                ),
            )}
        </svg>
    );
}