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
