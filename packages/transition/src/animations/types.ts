import type { ComponentType } from "react";
import type { TransitionRefs } from "./refs";

export type ColorControl<
    TOptions extends object,
    TName extends string,
> = {
    type: "color";
    key: TName;
    label: string;
    getValue: (options: TOptions) => string | undefined;
    setValue: (options: TOptions, value: string) => TOptions;
};

export type NumberControl<
    TOptions extends object,
    TName extends string,
> = {
    type: "number";
    key: TName;
    label: string;
    min?: number;
    max?: number;
    rangeMax?: number;
    getValue: (options: TOptions) => number | undefined;
    setValue: (options: TOptions, value: number) => TOptions;
};

export type SelectControl<
    TOptions extends object,
    TName extends string,
> = {
    type: "select";
    key: TName;
    label: string;
    options: readonly {
        label: string;
        value: string;
    }[];
    getValue: (options: TOptions) => string | undefined;
    setValue: (options: TOptions, value: string) => TOptions;
};

type AnimationControlForOption<
    TOptions extends object,
    TName extends string,
    TValue,
> = NonNullable<TValue> extends boolean
    ? ToggleControl<TOptions, TName>
    : NonNullable<TValue> extends number
        ? NumberControl<TOptions, TName>
        : NonNullable<TValue> extends string
            ? ColorControl<TOptions, TName> | SelectControl<TOptions, TName>
            : never;

export type AnimationControlForOptions<TOptions extends object> = {
    [TName in Extract<keyof TOptions, string>]-?: AnimationControlForOption<
        TOptions,
        TName,
        TOptions[TName]
    >;
}[Extract<keyof TOptions, string>];

export type AnimationMetadata<
    TOptions extends object,
    TId extends string = string,
> = {
    id: TId;
    name: string;
    category: string;
    description: string;
    controls: readonly AnimationControlForOptions<TOptions>[];
};

export type AnimationSvgProps<TOptions extends object> = {
    refs: TransitionRefs;
    preview?: boolean;
    options?: TOptions;
};

export type AnimationModule<
    TOptions extends object,
    TId extends string = string,
> = {
    id: TId;
    createRefs: () => TransitionRefs;

    defaults: Readonly<TOptions>;

    metadata: AnimationMetadata<TOptions, TId>;

    play: (
        refs: TransitionRefs,
        onCovered: () => void,
        options?: TOptions,
    ) => Promise<void>;

    Svg: ComponentType<AnimationSvgProps<TOptions>>;
};

export type ToggleControl<
    TOptions extends object,
    TName extends string,
> = {
    type: "toggle";
    key: TName;
    label: string;
    getValue: (options: TOptions) => boolean | undefined;
    setValue: (options: TOptions, value: boolean) => TOptions;
};