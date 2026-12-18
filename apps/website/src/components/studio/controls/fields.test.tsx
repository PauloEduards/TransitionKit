import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { ColorField, NumberField } from "./fields";

const color = { key: "color", type: "color", label: "Color" } as const;
const duration = { key: "duration", type: "number", label: "Duration", min: 0.4, max: 2, step: 0.05 } as const;

function hexInput() {
    return screen.getByLabelText("Color hex value") as HTMLInputElement;
}

test("a partial hex typed into the color field never reaches onChange", () => {
    const onChange = vi.fn();
    render(<ColorField control={color} value="#22D3EE" onChange={onChange} />);

    for (const draft of ["#2", "#22D", "#22D3E"]) fireEvent.change(hexInput(), { target: { value: draft } });

    expect(onChange).not.toHaveBeenCalled();
});

test("a full 6-digit hex is pushed while typing", () => {
    const onChange = vi.fn();
    render(<ColorField control={color} value="#22D3EE" onChange={onChange} />);

    fireEvent.change(hexInput(), { target: { value: "#ff0066" } });

    expect(onChange).toHaveBeenCalledWith("#FF0066");
});

test("on blur a 3-digit hex is expanded and pushed", () => {
    const onChange = vi.fn();
    render(<ColorField control={color} value="#22D3EE" onChange={onChange} />);

    fireEvent.change(hexInput(), { target: { value: "#f06" } });
    fireEvent.blur(hexInput());

    expect(onChange).toHaveBeenCalledWith("#FF0066");
});

test("on blur an invalid draft is discarded and the last valid color shows again", () => {
    const onChange = vi.fn();
    render(<ColorField control={color} value="#22D3EE" onChange={onChange} />);

    fireEvent.change(hexInput(), { target: { value: "#2" } });
    fireEvent.blur(hexInput());

    expect(onChange).not.toHaveBeenCalled();
    expect(hexInput().value).toBe("#22D3EE");
});

test("number field accepts a decimal comma", () => {
    const onChange = vi.fn();
    render(<NumberField control={duration} value={1} fallback={1} onChange={onChange} />);
    const input = screen.getAllByRole("textbox")[0];

    fireEvent.change(input, { target: { value: "1,5" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onChange).toHaveBeenCalledWith(1.5);
});

const size = {
    key: "squareSize",
    type: "number",
    label: "Square size (px)",
    min: 60,
    max: 320,
    step: 10,
    inputMin: 20,
    hint: "Below 60px performance drops.",
} as const;

test("typed values go below the slider's min, down to inputMin", () => {
    const onChange = vi.fn();
    render(<NumberField control={size} value={80} fallback={80} onChange={onChange} />);
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "30" } });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.change(input, { target: { value: "5" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onChange.mock.calls).toEqual([[30], [20]]);
    expect((screen.getByRole("slider") as HTMLInputElement).min).toBe("60");
});

test("a hint renders a '!' button described by its tooltip", () => {
    render(<NumberField control={size} value={80} fallback={80} onChange={() => {}} />);
    const button = screen.getByRole("button", { name: "About Square size (px)" });
    const tooltip = screen.getByRole("tooltip", { hidden: true });

    expect(button.textContent).toBe("!");
    expect(button.getAttribute("aria-describedby")).toBe(tooltip.id);
    expect(tooltip.textContent).toBe(size.hint);
});

test("no hint, no '!' button", () => {
    render(<NumberField control={duration} value={1} fallback={1} onChange={() => {}} />);

    expect(screen.queryByRole("button")).toBeNull();
});
