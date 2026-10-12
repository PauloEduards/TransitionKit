"use client";

import { useNextAdapter } from "./adapters/next";
import { TransitionRoot, type TransitionRootProps } from "./TransitionRoot";

export type TransitionProviderProps = Omit<TransitionRootProps, "adapter" | "contained">;

/** Put once in `app/layout.tsx`, around your pages. */
export function TransitionProvider(props: TransitionProviderProps) {
    const adapter = useNextAdapter();

    return <TransitionRoot adapter={adapter} {...props} />;
}
