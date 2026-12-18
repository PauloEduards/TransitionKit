import { expect, test } from "vitest";

import { cardPreviewOptions, previewDefaults } from "./catalog";

test("previewDefaults merges previewOptions over defaults", () => {
    const entry = { defaults: { fill: "color", image: "" }, previewOptions: { image: "/media/tk-cover.jpg" } };

    expect(previewDefaults(entry)).toEqual({ fill: "color", image: "/media/tk-cover.jpg" });
});

test("cardPreviewOptions shrinks Square Fill squares on cards only", () => {
    const entry = { slug: "square-fill", defaults: { squareSize: 80, color: "#fff" }, previewOptions: {} };

    expect(cardPreviewOptions(entry)).toEqual({ squareSize: 28, color: "#fff" });
    expect(previewDefaults(entry)).toEqual({ squareSize: 80, color: "#fff" });
});

test("cardPreviewOptions leaves other transitions as previewDefaults", () => {
    const entry = { slug: "draw", defaults: { color: "#fff" }, previewOptions: {} };

    expect(cardPreviewOptions(entry)).toEqual(previewDefaults(entry));
});
