import {
    animations,
    type AnimationMetadata,
    type AnimationName,
    type AnimationOptions,
} from "@transition-system/core";

export type TransitionCategory =
    | "draw"
    | "lines"
    | "circle"
    | "multi-line"
    | "diagonalSquareFill";

export type TransitionCatalogItem<
    TName extends AnimationName = AnimationName,
> = TName extends AnimationName
    ? {
          id: TName;
          metadata: AnimationMetadata<
              AnimationOptions<TName>,
              TName
          >;
      }
    : never;

export const transitionCatalog = [
    {
        id: "draw",
        metadata: animations.draw.metadata,
    },

    {
        id: "diagonalLine",
        metadata: animations.diagonalLine.metadata,
    },
    {
        id: "multiLineH",
        metadata: animations.multiLineH.metadata,
    },
    {
    id: "multiLineV",
    metadata: animations.multiLineV.metadata,
    },
    {
    id: "diagonalSquareFill",
    metadata: animations.diagonalSquareFill.metadata,
    },
] as const satisfies readonly TransitionCatalogItem[];

export type CatalogAnimationName =
    (typeof transitionCatalog)[number]["id"];