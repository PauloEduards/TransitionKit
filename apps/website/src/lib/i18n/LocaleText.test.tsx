import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { LocaleText, Reserve } from "./LocaleText";

test("renders every language in one cell and exposes only the active one", () => {
    render(
        <button type="button">
            <LocaleText locale="pt" render={(d) => d.home.browse} />
        </button>,
    );

    // The accessible name ignores the hidden English copy.
    expect(screen.getByRole("button").textContent).toContain("Browse library");
    expect(screen.getByRole("button", { name: "Explorar biblioteca" })).toBeTruthy();

    const english = screen.getByText("Browse library");
    expect(english.getAttribute("aria-hidden")).toBe("true");
    expect(english.className).toContain("invisible");
    expect(english.getAttribute("lang")).toBe("en");
    expect(english.hasAttribute("data-nosnippet")).toBe(true);

    const portuguese = screen.getByText("Explorar biblioteca");
    expect(portuguese.hasAttribute("aria-hidden")).toBe(false);
    expect(portuguese.className).not.toContain("invisible");
});

test("variants share one grid cell so the box fits the largest", () => {
    const { container } = render(
        <Reserve
            active="b"
            block
            variants={[
                { id: "a", content: "short" },
                { id: "b", content: "a much longer variant" },
            ]}
        />,
    );

    const box = container.firstElementChild!;
    expect(box.className).toContain("grid");
    for (const item of box.children) expect(item.className).toContain("col-start-1 row-start-1");
});
