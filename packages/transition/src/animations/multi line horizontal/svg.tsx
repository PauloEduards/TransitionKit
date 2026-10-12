"use client";

import type { TransitionRefs } from "../refs";
import type { MultiLineHOptions } from "./options";

type Props = {
    refs: TransitionRefs;
    preview?: boolean;
    options?: MultiLineHOptions;
};

export function MultiLineHSvg({
    refs,
    preview = false,
    options,
}: Props) {
    const quantity = options?.quantity ?? 21;

    const width = 1921;
    const height = 1035;

    const lineHeight = height / quantity;

    refs.lines.current.length = quantity;

    return (
        <svg
            className={
                preview
                    ? "pointer-events-none absolute inset-0 block h-full w-full "
                    : "pointer-events-none absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 "
            }
            style={
                preview
                    ? undefined
                    : {
                        width: "103vw",
                        height: "100vh",
                        zIndex: 9999,
                    }
            }
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            {Array.from({ length: quantity }).map((_, index) => {
                const y = index * lineHeight;

                return (
                    <rect
                        key={index}
                        ref={(element) => {
                            if (element) {
                                refs.lines.current[index] = element;
                            }
                        }}
                        x="-200"
                        y={y}
                        width="2321"
                        height={lineHeight + 1}
                        rx="20" /* Mude esse valor para aumentar/diminuir o arredondamento */
                    />
                );
            })}
        </svg>
    );
}