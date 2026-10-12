"use client";

import type { TransitionRefs } from "../refs";

type Props = {
    refs: TransitionRefs;
    className?: string;
    preview?: boolean;
};

const LINE_COUNT = 64;

export function LineSwarmSvg({
    refs,
    className = "",
    preview = false,
}: Props) {
    const spacing = 1035 / LINE_COUNT;

    return (
        <svg
            className={
                preview
                    ? `pointer-events-none absolute inset-0 block h-full w-full ${className}`
                    : `pointer-events-none absolute left-1/2 top-0 block -translate-x-1/2 ${className}`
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
            {Array.from({ length: LINE_COUNT }).map((_, index) => {
                const y = index * spacing;

                return (
                    <path
                        key={index}
                        ref={(element) => {
                            if (element) {
                                refs.lines.current[index] = element;
                            }
                        }}
                        d={`M-600 ${y} H2521`}
                        strokeWidth={20}
                        strokeLinecap="round"
                    />
                );
            })}
        </svg>
    );
}