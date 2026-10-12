import type { NumberControl } from "./defineMeta";

/** Empty/NaN → fallback; otherwise clamped to [min, max] and snapped to step. */
export function sanitizeNumber(raw: string | number, control: NumberControl, fallback: number): number {
    if (typeof raw === "string" && raw.trim() === "") return fallback;

    const value = Number(raw);
    if (!Number.isFinite(value)) return fallback;

    const { min, max, step } = control;
    const clamped = Math.min(max, Math.max(min, value));
    const snapped = min + Math.round((clamped - min) / step) * step;
    const decimals = (String(step).split(".")[1] ?? "").length;

    return Number(Math.min(max, snapped).toFixed(decimals));
}

export function isCompleteHex(value: string): boolean {
    return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
}
