import { render } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { DotGrid } from "./DotGrid";

let reduce = false;

beforeEach(() => {
    reduce = false;
    window.matchMedia = ((query: string) => ({
        matches: query.includes("reduce") ? reduce : false,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
    vi.restoreAllMocks();
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 50));

test("DotGrid adds no click listener anywhere", () => {
    const onWindow = vi.spyOn(window, "addEventListener");
    // React itself delegates events on the root container; only window and the canvas matter.
    const onElements = vi.spyOn(HTMLCanvasElement.prototype, "addEventListener");

    render(<DotGrid />);

    const events = [...onWindow.mock.calls, ...onElements.mock.calls].map(([type]) => type);
    expect(events).not.toContain("click");
});

test("DotGrid schedules no animation frame without pointer movement", async () => {
    const raf = vi.spyOn(window, "requestAnimationFrame");

    render(<DotGrid />);
    await flush();

    expect(raf).not.toHaveBeenCalled();
});

test("several pointer moves in one frame schedule a single redraw", async () => {
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1);
    vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue(
        new DOMRect(0, 0, 800, 600),
    );

    render(<DotGrid />);
    for (let i = 0; i < 3; i++) {
        window.dispatchEvent(new MouseEvent("pointermove", { clientX: 10 + i, clientY: 10 }));
    }

    expect(raf).toHaveBeenCalledTimes(1);
});

test("with reduced motion the grid stays static and ignores pointer moves", async () => {
    reduce = true;
    const raf = vi.spyOn(window, "requestAnimationFrame");

    render(<DotGrid />);
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 10, clientY: 10 }));
    await flush();

    expect(raf).not.toHaveBeenCalled();
});
