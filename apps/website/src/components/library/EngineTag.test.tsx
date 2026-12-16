import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { EngineTag } from "./EngineTag";

const GSAP = "Animated with HTML/SVG elements driven by GSAP. Lightweight, runs in every browser, easy to tweak in code.";
const WEBGL =
    "Drawn by the GPU in a WebGL shader. Allows organic effects like liquid and ink at a fixed cost per pixel. Needs WebGL2; falls back to a fade without it.";

test("renders the WebGL label and its tooltip text", () => {
    render(<EngineTag engine="webgl" />);

    expect(screen.getByText("WebGL")).toBeTruthy();
    expect(screen.getByRole("tooltip").textContent).toBe(WEBGL);
});

test("renders the GSAP label and its tooltip text", () => {
    render(<EngineTag engine="gsap" />);

    expect(screen.getByText("GSAP")).toBeTruthy();
    expect(screen.getByRole("tooltip").textContent).toBe(GSAP);
});

test("is not focusable by default", () => {
    const { container } = render(<EngineTag engine="webgl" descriptionId="engine-info" />);

    expect(container.querySelector("[tabindex]")).toBeNull();
    expect(screen.getByRole("tooltip").id).toBe("engine-info");
});

test("focusable chip has tabIndex 0 and is described by its tooltip", () => {
    render(<EngineTag engine="webgl" focusable />);

    const chip = screen.getByText("WebGL");
    const tooltip = screen.getByRole("tooltip");

    expect(chip.getAttribute("tabindex")).toBe("0");
    expect(tooltip.id).not.toBe("");
    expect(chip.getAttribute("aria-describedby")).toBe(tooltip.id);
});
