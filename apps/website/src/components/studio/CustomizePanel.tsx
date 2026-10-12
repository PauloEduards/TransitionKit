"use client";

import type { Control } from "@transmotionkit/transitions/meta/defineMeta";
import { getOptionValue, setOptionValue } from "@transmotionkit/transitions/meta/optionPath";

import { ColorField, NumberField, SelectField, ToggleField } from "./controls/fields";

type Props = {
    controls: Control[];
    values: Record<string, unknown>;
    defaults: Record<string, unknown>;
    onChange: (values: Record<string, unknown>) => void;
};

export function CustomizePanel({ controls, values, defaults, onChange }: Props) {
    const set = (key: string, value: unknown) => onChange(setOptionValue(values, key, value));

    return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {controls.map((control) => {
                const value = getOptionValue(values, control.key);

                switch (control.type) {
                    case "color":
                        return (
                            <ColorField key={control.key} control={control} value={String(value)} onChange={(v) => set(control.key, v)} />
                        );
                    case "number":
                        return (
                            <NumberField
                                key={control.key}
                                control={control}
                                value={Number(value)}
                                fallback={Number(getOptionValue(defaults, control.key))}
                                onChange={(v) => set(control.key, v)}
                            />
                        );
                    case "select":
                        return (
                            <SelectField key={control.key} control={control} value={String(value)} onChange={(v) => set(control.key, v)} />
                        );
                    case "toggle":
                        return (
                            <ToggleField key={control.key} control={control} value={Boolean(value)} onChange={(v) => set(control.key, v)} />
                        );
                }
            })}
        </div>
    );
}
