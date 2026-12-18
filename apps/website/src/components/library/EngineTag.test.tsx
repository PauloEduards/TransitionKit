import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { EngineTag } from "./EngineTag";

const GSAP = "HTML/SVG elements animated with GSAP. Runs in every browser.";
const WEBGL = "GPU shader. Requires WebGL2; falls back to a fade.";

test("renders the WebGL label and its tooltip text", () => {
    render(<EngineTag engine="webgl" />);

    expect(screen.getByText("WebGL")).toBeTruthy();
    expect(screen.getByRole("tooltip", { hidden: true }).textContent).toBe(WEBGL);
});

test("renders the GSAP label and its tooltip text", () => {
    render(<EngineTag engine="gsap" />);

    expect(screen.getByText("GSAP")).toBeTruthy();
    expect(screen.getByRole("tooltip", { hidden: true }).textContent).toBe(GSAP);
});

test("is not focusable by default, and its tooltip stays out of a parent link's name", () => {
    const { container } = render(<EngineTag engine="webgl" descriptionId="engine-info" />);
    const tooltip = screen.getByRole("tooltip", { hidden: true });

    expect(container.querySelector("[tabindex]")).toBeNull();
    expect(tooltip.id).toBe("engine-info");
    // Hidden from the tree, yet still read through the link's aria-describedby.
    expect(tooltip.getAttribute("aria-hidden")).toBe("true");
});

test("focusable chip has tabIndex 0 and is described by its tooltip", () => {
    render(<EngineTag engine="webgl" focusable />);

    const chip = screen.getByText("WebGL");
    const tooltip = screen.getByRole("tooltip");

    expect(chip.getAttribute("tabindex")).toBe("0");
    expect(tooltip.id).not.toBe("");
    expect(chip.getAttribute("aria-describedby")).toBe(tooltip.id);
    expect(tooltip.hasAttribute("aria-hidden")).toBe(false);
});
