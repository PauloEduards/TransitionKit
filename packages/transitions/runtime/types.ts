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
    /** Click position relative to the overlay's top-left corner; its center without a click. */
    origin: { x: number; y: number };
    /** "back" when revealing after browser back/forward. */
    direction: "forward" | "back";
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
    /** False when the browser cannot run this transition; the runtime fades instead. */
    supported?(): boolean;
    /** Color that actually covers the page, used by the fade panel. */
    coverColor?(options: Required<TOptions>): string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyTransition = TransitionDefinition<any>;

export type RouterAdapter = {
    navigate: (href: string) => void;
    waitForReady: (href: string) => Promise<void>;
    currentHref: () => string;
};
