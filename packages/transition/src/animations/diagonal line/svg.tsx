"use client";

import { useId } from "react";

import type { TransitionRefs } from "../refs";
import type { DiagonalLineOptions } from "./options";

type Props = {
    refs: TransitionRefs;
    className?: string;
    preview?: boolean;
    options?: DiagonalLineOptions;
};

export function DiagonalLineSvg({
    refs,
    className = "",
    preview = false,
    options,
}: Props) {
    const maskId = useId().replace(/:/g, "");

    const angle = options?.angle ?? 45;

    const transform = `rotate(${angle} 960.5 517.5)`;

    return (
        <svg
            className={
                preview
                    ? `pointer-events-none absolute inset-0 block h-full w-full ${className}`
                    : `absolute left-1/2 top-0 block -translate-x-1/2 ${className}`
            }
            style={
                preview
                    ? undefined
                    : {
                          width: "110vw",
                          height: "100vh",
                          zIndex: 9999,
                      }
            }
            viewBox="0 0 1921 1035"
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <mask
                    id={maskId}
                    maskUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="1921"
                    height="1035"
                >
                    <rect
                        x="0"
                        y="0"
                        width="1921"
                        height="1035"
                        fill="white"
                    />

                    <path
                        ref={refs.mask}
                        d="M -500 517.5 L 2421 517.5"
                        transform={transform}
                        stroke="black"
                        strokeWidth={0}
                        strokeLinecap="round"
                    />
                </mask>
            </defs>

            <g mask={`url(#${maskId})`}>
                <path
                    ref={refs.line1}
                    d="M -500 517.5 L 2421 517.5"
                    transform={transform}
                    stroke="#ff5a5f"
                    strokeWidth={0}
                    strokeLinecap="round"
                />

                <path
                    ref={refs.line2}
                    d="M -500 517.5 L 2421 517.5"
                    transform={transform}
                    stroke="#3c3c3c"
                    strokeWidth={0}
                    strokeLinecap="round"
                />

                <path
                    ref={refs.line3}
                    d="M -500 517.5 L 2421 517.5"
                    transform={transform}
                    stroke="#087e8b"
                    strokeWidth={0}
                    strokeLinecap="round"
                />
            </g>
        </svg>
    );
}