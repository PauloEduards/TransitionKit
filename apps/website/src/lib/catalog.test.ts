import { expect, test } from "vitest";

import { previewDefaults } from "./catalog";

test("previewDefaults merges previewOptions over defaults", () => {
    const entry = { defaults: { fill: "color", image: "" }, previewOptions: { image: "/media/tk-cover.jpg" } };

    expect(previewDefaults(entry)).toEqual({ fill: "color", image: "/media/tk-cover.jpg" });
});
