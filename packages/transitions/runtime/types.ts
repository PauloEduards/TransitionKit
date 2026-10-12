import type { ReactNode } from "react";

export type TransitionTimelines = {
    /** Ends with the screen 100% covered. */
    cover: gsap.core.Timeline;
    /** Starts covered, ends with the screen free. */
    reveal: gsap.core.Timeline;
};

export type TransitionContext = {
    /** Overlay container — scope for selectors. */
    root: HTMLElement;
    /** Viewport (or stage) size, read once before animating. */
    width: number;
    height: number;
    /** Click position that started the transition. */
    origin: { x: number; y: number };
};

export type TransitionViewProps<TOptions extends object> = {
    options: Required<TOptions>;
    width: number;
    height: number;
};

export type TransitionDefinition<TOptions extends object> = {
    name: string;
    defaults: Required<TOptions>;
    // Method-style signatures keep definitions with specific options
    // assignable to `AnyTransition` (parameter bivariance).
    View: {
        bivarianceHack(props: TransitionViewProps<TOptions>): ReactNode;
    }["bivarianceHack"];
    build(ctx: TransitionContext, options: Required<TOptions>): TransitionTimelines;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyTransition = TransitionDefinition<any>;

export type RouterAdapter = {
    navigate: (href: string) => void;
    waitForReady: (href: string) => Promise<void>;
    currentHref: () => string;
};
