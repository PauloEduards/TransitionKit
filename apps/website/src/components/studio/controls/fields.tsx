"use client";

import { useId, useState, type ReactNode } from "react";
import type {
    ColorControl,
    NumberControl,
    SelectControl,
    ToggleControl,
} from "@transmotionkit/transitions/meta/defineMeta";
import { isCompleteHex, normalizeHex, sanitizeNumber } from "@transmotionkit/transitions/meta/sanitize";

import { cx } from "@/lib/cx";
import { useDictionary } from "@/lib/i18n/LocaleProvider";

const shell = "flex flex-col gap-3 rounded-card border border-border bg-surface/50 p-4";
const labelClass = "text-sm font-medium text-text";
const inputClass =
    "rounded-control border border-border bg-bg px-2.5 font-mono text-xs text-text outline-none " +
    "transition-colors duration-(--duration-fast) focus:border-accent/60";

function Field({ label, htmlFor, aside, children }: { label: string; htmlFor?: string; aside?: ReactNode; children?: ReactNode }) {
    return (
        <div className={shell}>
            <div className="flex items-center justify-between gap-3">
                <label htmlFor={htmlFor} className={labelClass}>
                    {label}
                </label>
                {aside}
            </div>
            {children}
        </div>
    );
}

/** Small "!" button; hovering or focusing it opens a card with the note. */
function Hint({ label, text, active }: { label: string; text: string; active: boolean }) {
    const id = useId();
    const { fields } = useDictionary();

    return (
        <span className="group/hint relative inline-flex">
            <button
                type="button"
                aria-label={fields.about(label)}
                aria-describedby={id}
                className={cx(
                    "flex h-5 w-5 cursor-help items-center justify-center rounded-pill border font-mono text-[11px] leading-none font-semibold",
                    "transition-colors duration-(--duration-fast)",
                    active
                        ? "border-accent/60 bg-accent/15 text-accent"
                        : "border-border bg-bg text-text-muted hover:border-text-subtle hover:text-text",
                )}
            >
                !
            </button>
            {/* Padding (not margin) bridges the gap so the pointer can move onto the card. */}
            <span
                role="tooltip"
                id={id}
                className="invisible absolute top-full right-0 z-20 w-64 max-w-[calc(100vw-8rem)] pt-2 group-hover/hint:visible group-focus-within/hint:visible"
            >
                <span className="block rounded-control border border-border bg-surface-2 p-3 text-left text-xs leading-5 font-normal text-text-muted shadow-lg shadow-black/40">
                    {text}
                </span>
            </span>
        </span>
    );
}

export function ColorField({ control, value, onChange }: { control: ColorControl; value: string; onChange: (v: string) => void }) {
    const id = useId();
    const { fields } = useDictionary();
    const [draft, setDraft] = useState(value);
    const [synced, setSynced] = useState(value);

    // Follow external changes (picker, reset) without an effect.
    if (value !== synced) {
        setSynced(value);
        setDraft(value);
    }

    const commitDraft = (next: string) => {
        const normalized = next.startsWith("#") ? next : `#${next}`;
        setDraft(normalized);
        // Partial hex while typing never reaches the preview.
        if (isCompleteHex(normalized)) onChange(normalized.toUpperCase());
    };

    return (
        <Field
            label={control.label}
            htmlFor={id}
            aside={
                <span className="flex items-center gap-2">
                    <input
                        id={id}
                        value={draft}
                        maxLength={7}
                        spellCheck={false}
                        aria-label={fields.hex(control.label)}
                        onChange={(event) => commitDraft(event.target.value.trim())}
                        onBlur={() => {
                            // Short "#RGB" is accepted once editing ends; anything else reverts.
                            const normalized = normalizeHex(draft);
                            if (normalized && normalized !== value) onChange(normalized);
                            else setDraft(value);
                        }}
                        className={cx(inputClass, "h-8 w-[5.5rem] uppercase")}
                    />
                    <input
                        type="color"
                        value={isCompleteHex(value) ? value : "#000000"}
                        aria-label={fields.picker(control.label)}
                        onChange={(event) => onChange(event.target.value.toUpperCase())}
                        className="h-8 w-8 cursor-pointer rounded-control border border-border bg-transparent p-0.5 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-[5px] [&::-webkit-color-swatch]:border-none"
                    />
                </span>
            }
        />
    );
}

export function NumberField({
    control,
    value,
    fallback,
    onChange,
}: {
    control: NumberControl;
    value: number;
    fallback: number;
    onChange: (v: number) => void;
}) {
    const id = useId();
    const [draft, setDraft] = useState(String(value));
    const [synced, setSynced] = useState(value);

    if (value !== synced) {
        setSynced(value);
        setDraft(String(value));
    }

    const commit = (raw: string) => {
        const next = sanitizeNumber(raw, control, fallback);
        setDraft(String(next));
        onChange(next);
    };

    return (
        <Field
            label={control.label}
            htmlFor={id}
            aside={
                <span className="flex items-center gap-2">
                    {control.hint && <Hint label={control.label} text={control.hint} active={value < control.min} />}
                    <input
                        id={id}
                        inputMode="decimal"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onBlur={(event) => commit(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") commit(event.currentTarget.value);
                        }}
                        className={cx(inputClass, "h-8 w-16 text-right")}
                    />
                </span>
            }
        >
            {/* Stops at `min`; values typed below it (down to `inputMin`) park the thumb at the start. */}
            <input
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={value}
                aria-label={control.label}
                onChange={(event) => commit(event.target.value)}
                className="h-1.5 w-full cursor-pointer accent-accent"
            />
        </Field>
    );
}

export function SelectField({ control, value, onChange }: { control: SelectControl; value: string; onChange: (v: string) => void }) {
    const id = useId();

    if (control.options.length <= 3) {
        return (
            <Field label={control.label}>
                <div role="radiogroup" aria-label={control.label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-bg p-1">
                    {control.options.map((option) => {
                        const checked = option.value === value;
                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="radio"
                                aria-checked={checked}
                                onClick={() => onChange(option.value)}
                                className={cx(
                                    "rounded-[6px] px-2 py-1.5 text-xs font-medium transition-colors duration-(--duration-fast)",
                                    checked ? "bg-surface-2 text-text" : "text-text-muted hover:text-text",
                                )}
                            >
                                {option.label}
                            </button>
                        );
                    })}
                </div>
            </Field>
        );
    }

    return (
        <Field label={control.label} htmlFor={id}>
            <select
                id={id}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={cx(inputClass, "h-9 w-full font-sans text-sm")}
            >
                {control.options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </Field>
    );
}

export function ToggleField({ control, value, onChange }: { control: ToggleControl; value: boolean; onChange: (v: boolean) => void }) {
    const id = useId();

    return (
        <Field
            label={control.label}
            htmlFor={id}
            aside={
                <button
                    id={id}
                    type="button"
                    role="switch"
                    aria-checked={value}
                    onClick={() => onChange(!value)}
                    className={cx(
                        "relative h-6 w-11 rounded-pill border transition-colors duration-(--duration-fast)",
                        value ? "border-accent/60 bg-accent/25" : "border-border bg-bg",
                    )}
                >
                    <span
                        className={cx(
                            "absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-pill transition-[left,background-color] duration-(--duration-base) ease-(--ease-out)",
                            value ? "left-[22px] bg-accent" : "left-[3px] bg-text-subtle",
                        )}
                    />
                </button>
            }
        />
    );
}
