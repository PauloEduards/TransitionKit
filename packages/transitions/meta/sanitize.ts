import type { NumberControl } from "./defineMeta";

/** Empty/NaN → fallback; otherwise clamped to [inputMin ?? min, max] and snapped to step. */
export function sanitizeNumber(raw: string | number, control: NumberControl, fallback: number): number {
    if (typeof raw === "string" && raw.trim() === "") return fallback;

    // Locales with a decimal comma type "1,5".
    const value = Number(typeof raw === "string" ? raw.replace(",", ".") : raw);
    if (!Number.isFinite(value)) return fallback;

    const { max, step } = control;
    const min = control.inputMin ?? control.min;
    const clamped = Math.min(max, Math.max(min, value));
    const snapped = min + Math.round((clamped - min) / step) * step;
    const decimals = (String(step).split(".")[1] ?? "").length;

    return Number(Math.min(max, snapped).toFixed(decimals));
}

/** A full #RRGGBB value — the only form pushed live while someone types. */
export function isCompleteHex(value: string): boolean {
    return /^#[0-9a-f]{6}$/i.test(value);
}

/** "#RGB" / "#RRGGBB" (with or without "#") → "#RRGGBB" uppercase; otherwise null. */
export function normalizeHex(value: string): string | null {
    const hex = value.trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(hex)) return `#${[...hex].map((c) => c + c).join("")}`.toUpperCase();
    if (/^[0-9a-f]{6}$/i.test(hex)) return `#${hex}`.toUpperCase();
    return null;
}
