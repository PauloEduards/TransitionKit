import type { TransitionDefinition } from "./types";

/** Identity helper so `defaults`, `View` and `build` share one inferred options type. */
export function defineTransition<TOptions extends object>(
    def: TransitionDefinition<TOptions>,
): TransitionDefinition<TOptions> {
    return def;
}
