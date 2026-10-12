import { ambientLines } from "./backgroud home";

export const backgroundAnimations = {
    ambientLines,
} as const;

export type BackgroundAnimationName =
    keyof typeof backgroundAnimations;

export type BackgroundAnimationModules =
    typeof backgroundAnimations;