import { expect, test } from "vitest";

import { isCurrent } from "./NavLinks";

test("a section is current on its own page and the pages under it", () => {
    expect(isCurrent("/transitions", "/transitions")).toBe(true);
    expect(isCurrent("/transitions/draw", "/transitions")).toBe(true);
    expect(isCurrent("/get-started/installation", "/get-started")).toBe(true);
});

test("a section is not current elsewhere, even with a shared prefix", () => {
    expect(isCurrent("/", "/transitions")).toBe(false);
    expect(isCurrent("/transitions-old", "/transitions")).toBe(false);
});
