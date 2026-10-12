import type {
  AnimationName,
  AnimationOptionsByName,
} from "./animations/animations";

export type TransitionState = "idle" | "leaving" | "animating" | "routing";

export type TransitionOrigin = {
  x: number;
  y: number;
};

export type TransitionRequest = {
  [TName in AnimationName]: {
    href: string;
    animation: TName;
    options?: AnimationOptionsByName[TName];
    origin: TransitionOrigin;
  };
}[AnimationName];
