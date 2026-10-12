"use client";

import type {
    AnimationMetadata,
} from "@transition-system/core";

interface AnimationControlsPanelProps<
    TOptions extends object,
> {
    metadata: AnimationMetadata<TOptions>;
    overrides: TOptions;
    resolvedOptions: TOptions;
    onChange: (options: TOptions) => void;
}

export default function AnimationControlsPanel<
    TOptions extends object,
>({
    metadata,
    overrides,
    resolvedOptions,
    onChange,
}: AnimationControlsPanelProps<TOptions>) {
    return (
        <div className="grid gap-2 lg:grid-cols-1 md:grid-cols-2 sm:grid-cols-1">
            {metadata.controls.map((control) => {
                /* =========================
                 * COLOR
                 * ========================= */
                if (
                    control.type ===
                    "color"
                ) {
                    const value =
                        control.getValue(
                            resolvedOptions,
                        );

                    return (
                        <div
                            key={control.key}
                            className="group flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/20 p-3 hover:border-white/[0.1] hover:bg-white/[0.02] transition-colors w-full"
                        >
                            {/* Bloco da Esquerda: min-w-0 e flex-1 garantem que ele respeite o espaço restante */}
                            <div className="flex flex-col min-w-0 gap-1 items-start">
                                <p className="text-[10px] font-semibold text-zinc-200 w-full">
                                    {control.label}
                                </p>
                                <div className="flex items-center gap-2 w-full">


                                    <input
                                        type="text"
                                        maxLength={7}
                                        aria-label="Color hex input"
                                        className="bg-zinc-800   w-13 border-none outline-none font-mono text-[11px] uppercase tracking-wide text-zinc-500  
                                        focus:ring-0 
                                        focus:text-zinc-300"
                                        value={typeof value === "string" ? value : "#000000"}
                                        onChange={(event) => {
                                            let inputValue = event.target.value;

                                            if (inputValue.length > 0 && !inputValue.startsWith('#')) {
                                                inputValue = '#' + inputValue;
                                            }

                                            const isValidHexCharacter = /^#[0-9A-Fa-f]*$/.test(inputValue);

                                            if (inputValue === "" || isValidHexCharacter) {
                                                onChange(
                                                    control.setValue(
                                                        overrides,
                                                        inputValue.toUpperCase(),
                                                    ),
                                                );
                                            }
                                        }}
                                    />

                                {/* Bloco da Direita: Input de Cor estilizado */}
                                <div className="flex items-center rounded-lg border border-white/8 bg-zinc-900/50 backdrop-blur-md shadow-inner">
                                    <input
                                        type="color"
                                        value={typeof value === "string" ? value : "#000000"}
                                        aria-label="Color picker"
                                        onChange={(event) => {
                                            onChange(
                                                control.setValue(
                                                    overrides,
                                                    event.target.value,
                                                ),
                                            );
                                        }}
                                        className="h-4 w-4 cursor-pointer rounded-full bg-transparent border-none outline-none ring-1 ring-white/10 shadow-sm transition-transform active:scale-95 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch]:rounded-full"
                                        />
                                </div>
                                        </div>
                            </div>

                        </div>


                    );
                }

                /* =========================
                 * NUMBER
                 * ========================= */
                if (
                    control.type ===
                    "number"
                ) {
                    const value =
                        control.getValue(
                            resolvedOptions,
                        );

                    const numericValue =
                        typeof value ===
                            "number"
                            ? value
                            : 0;

                    const min =
                        control.min ??
                        0;

                    const max =
                        control.max ??
                        100;

                    const rangeMax =
                        control.rangeMax ??
                        max;

                    const sliderValue =
                        Math.min(
                            numericValue,
                            rangeMax,
                        );

                    return (
                        <div
                            key={control.key}
                            className="group rounded-xl border border-white/[0.07] bg-black/20 p-4 transition hover:border-white/[0.1] hover:bg-white/[0.02]"
                        >
                            <div className="mb-2 flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-zinc-200">
                                        {
                                            control.label
                                        }
                                    </p>

                            
                                </div>

                                <input
                                    type="number"
                                    value={
                                        numericValue
                                    }
                                    min={min}
                                    max={max}
                                    onChange={(
                                        event,
                                    ) => {
                                        onChange(
                                            control.setValue(
                                                overrides,
                                                Number(
                                                    event
                                                        .target
                                                        .value,
                                                ),
                                            ),
                                        );
                                    }}
                                    className="h-8 w-14 rounded-md border border-white/[0.08] bg-zinc-950 px-2 text-right font-mono text-xs text-zinc-200 outline-none transition focus:border-white/[0.18]"
                                />
                            </div>

                            <input
                                type="range"
                                min={min}
                                max={rangeMax}
                                step={1}
                                value={
                                    sliderValue
                                }
                                onChange={(
                                    event,
                                ) => {
                                    onChange(
                                        control.setValue(
                                            overrides,
                                            Number(
                                                event
                                                    .target
                                                    .value,
                                            ),
                                        ),
                                    );
                                }}
                                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-zinc-800 accent-cyan-400"
                            />

                            <div className="mt-2 flex justify-between text-[10px] text-zinc-700">
                                <span>
                                    {min}
                                </span>

                                <span>
                                    {rangeMax}
                                </span>
                            </div>
                        </div>
                    );
                }

                /* =========================
                 * TOGGLE
                 * ========================= */
                if (
                    control.type ===
                    "toggle"
                ) {
                    const value =
                        control.getValue(
                            resolvedOptions,
                        );

                    const checked =
                        typeof value ===
                            "boolean"
                            ? value
                            : false;

                    return (
                        <button
                            key={control.key}
                            type="button"
                            onClick={() =>
                                onChange(
                                    control.setValue(
                                        overrides,
                                        !checked,
                                    ),
                                )
                            }
                            className="group flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/20 p-4 text-left transition hover:border-white/[0.1] hover:bg-white/[0.02]"
                        >
                            <div>
                                <p className="text-sm font-medium text-zinc-200">
                                    {
                                        control.label
                                    }
                                </p>

                                <p className="mt-0.5 text-[11px] text-zinc-600">
                                    {checked
                                        ? "Enabled"
                                        : "Disabled"}
                                </p>
                            </div>

                            <span
                                className={[
                                    "relative h-6 w-11 rounded-full border transition-all",
                                    checked
                                        ? "border-cyan-400/40 bg-cyan-400/20"
                                        : "border-white/[0.08] bg-zinc-800",
                                ].join(
                                    " ",
                                )}
                            >
                                <span
                                    className={[
                                        "absolute top-1 h-4 w-4 rounded-full transition-all",
                                        checked
                                            ? "left-6 bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.6)]"
                                            : "left-1 bg-zinc-500",
                                    ].join(
                                        " ",
                                    )}
                                />
                            </span>
                        </button>
                    );
                }

                /* =========================
                 * SELECT
                 * ========================= */
                if (
                    control.type ===
                    "select"
                ) {
                    const value =
                        control.getValue(
                            resolvedOptions,
                        );

                    return (
                        <div
                            key={control.key}
                            className="rounded-xl border border-white/[0.07] bg-black/20 p-4 transition hover:border-white/[0.1] hover:bg-white/[0.02]"
                        >
                            <div className="mb-3">
                                <p className="text-sm font-medium text-zinc-200">
                                    {
                                        control.label
                                    }
                                </p>

                                <p className="mt-0.5 text-[11px] text-zinc-600">
                                    Select an option
                                </p>
                            </div>

                            <select
                                value={
                                    typeof value ===
                                        "string"
                                        ? value
                                        : ""
                                }
                                onChange={(
                                    event,
                                ) => {
                                    onChange(
                                        control.setValue(
                                            overrides,
                                            event
                                                .target
                                                .value,
                                        ),
                                    );
                                }}
                                className="h-10 w-full rounded-lg border border-white/[0.08] bg-zinc-950 px-3 text-xs text-zinc-200 outline-none transition focus:border-white/[0.18]"
                            >
                                {control.options.map(
                                    (
                                        option,
                                    ) => (
                                        <option
                                            key={
                                                option.value
                                            }
                                            value={
                                                option.value
                                            }
                                        >
                                            {
                                                option.label
                                            }
                                        </option>
                                    ),
                                )}
                            </select>
                        </div>
                    );
                }

                return null;
            })}
        </div>
    );
}