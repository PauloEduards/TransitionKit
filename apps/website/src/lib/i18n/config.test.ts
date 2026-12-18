import { expect, test } from "vitest";

import { htmlLang, isLocale, pickLocale } from "./config";

test.each([
    ["pt", "en-US", "pt"], // a valid cookie wins
    ["en", "pt-BR", "en"],
    ["fr", "pt-BR", "pt"], // an unknown cookie is ignored
    ["", "pt-BR", "pt"],
    [undefined, "en-US,pt;q=0.9", "en"], // first language by q-value
    [undefined, "en;q=0.5,pt-BR;q=0.8", "pt"],
    [undefined, "pt-PT", "pt"],
    [undefined, "PT-br", "pt"],
    [undefined, "*", "en"],
    [undefined, null, "en"],
    [undefined, "de-DE,fr;q=0.9", "en"],
] as const)("pickLocale(%j, %j) → %s", (cookie, header, expected) => {
    expect(pickLocale(cookie, header)).toBe(expected);
});

test("isLocale accepts only known locales", () => {
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("pt-BR")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
});

test("htmlLang maps pt to pt-BR", () => {
    expect(htmlLang.pt).toBe("pt-BR");
    expect(htmlLang.en).toBe("en");
});
