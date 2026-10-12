"use client";

import type { TransitionRefs } from "../refs";
import type { DrawOptions } from "./options";

type Props = {
    refs: TransitionRefs;
    preview?: boolean;
    options?: DrawOptions;
};

export function DrawSvg({
    refs,
    preview = false,
}: Props) {
    return (
        <svg
            className={
                preview
                    ? "absolute inset-0 block h-full w-full"
                    : "absolute left-1/2 top-0 block -translate-x-1/2"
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
            <path
                ref={refs.path}
                d="M27.502 52.4619C1131.5 -59.5389 -170.385 226.226 80.502 494.462C268.502 695.462 839.002 -181.538 1062 90.4618C1285 362.462 -195.998 639.962 128.002 958.961C452.002 1277.96 1407.68 -317.766 1697 110.462C1910.5 426.462 531.755 615.562 813.502 958.961C1042 1237.46 1584 190.462 1807.5 494.462C2031 798.462 524.502 1066.96 1893 933.962"
                stroke="black"
                strokeWidth={30}
                strokeLinecap="round"
                opacity={0}
            />
        </svg>
    );
}
