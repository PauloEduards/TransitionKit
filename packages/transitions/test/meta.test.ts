import type { NumberControl } from "../meta/defineMeta";
import { getOptionValue, setOptionValue } from "../meta/optionPath";
import { isCompleteHex, sanitizeNumber } from "../meta/sanitize";
import { createPreviewAdapter } from "../runtime/adapters/preview";

const num = (min: number, max: number, step: number): NumberControl => ({
    key: "n",
    type: "number",
    label: "N",
    min,
    max,
    step,
});

test("getOptionValue reads plain keys", () => {
    expect(getOptionValue({ quantity: 16 }, "quantity")).toBe(16);
});

test("getOptionValue reads array index paths", () => {
    expect(getOptionValue({ colors: ["#a", "#b"] }, "colors.1")).toBe("#b");
});

test("setOptionValue is immutable", () => {
    const original = { colors: ["#a"], quantity: 1 };
    const next = setOptionValue(original, "colors.0", "#c");

    expect(original.colors[0]).toBe("#a");
    expect(next.colors[0]).toBe("#c");
    expect(next.quantity).toBe(1);
    expect(Array.isArray(next.colors)).toBe(true);
});

test("sanitizeNumber: empty → fallback", () => {
    expect(sanitizeNumber("", num(4, 40, 1), 16)).toBe(16);
});

test("sanitizeNumber: NaN → fallback", () => {
    expect(sanitizeNumber(Number.NaN, num(4, 40, 1), 16)).toBe(16);
});

test("sanitizeNumber clamps to max and min", () => {
    expect(sanitizeNumber(999, num(4, 40, 1), 16)).toBe(40);
    expect(sanitizeNumber("1", num(4, 40, 1), 16)).toBe(4);
});

test("sanitizeNumber snaps to step without float noise", () => {
    expect(sanitizeNumber(0.93, num(0.4, 2, 0.05), 1)).toBe(0.95);
    expect(sanitizeNumber("1.26", num(0.4, 2, 0.05), 1)).toBe(1.25);
});

test.each(["#2", "#22D3E", "22D3EE", "", "#GGGGGG"])("isCompleteHex rejects %j", (value) => {
    expect(isCompleteHex(value)).toBe(false);
});

test.each(["#22D", "#22D3EE", "#22d3ee"])("isCompleteHex accepts %j", (value) => {
    expect(isCompleteHex(value)).toBe(true);
});

test("preview adapter swaps the simulated page on navigate and is ready next frame", async () => {
    const onSwap = vi.fn();
    const adapter = createPreviewAdapter(onSwap);

    adapter.navigate("/anything");
    await adapter.waitForReady("/anything");

    expect(onSwap).toHaveBeenCalledOnce();
    expect(adapter.currentHref()).toBe("preview://page");
});
