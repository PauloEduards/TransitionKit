import { expect, test } from "vitest";
import type { Control } from "@transmotionkit/transitions/meta/defineMeta";

import { catalog, findEntry } from "@/lib/catalog";
import { entryDescription, localizeControls, ptControlText } from "./transitionCopy";

test("en returns the meta text unchanged", () => {
    const circle = findEntry("circle")!;

    expect(entryDescription(circle, "en")).toBe(circle.description);
    expect(localizeControls(circle.controls, "en")).toEqual(circle.controls);
});

test("every transition has a Portuguese description", () => {
    for (const entry of catalog) {
        const pt = entryDescription(entry, "pt");
        expect(pt, entry.slug).not.toBe(entry.description);
        expect(pt.length, entry.slug).toBeGreaterThan(0);
    }
});

test("every control label, option label and hint has a Portuguese version", () => {
    for (const entry of catalog) {
        const translated = localizeControls(entry.controls, "pt");

        entry.controls.forEach((control, i) => {
            const pt = translated[i];
            const where = `${entry.slug}.${control.key}`;

            expect(pt.key, where).toBe(control.key);
            expect(pt.type, where).toBe(control.type);
            // Checked against the map, not "differs from English": some words are the same in both.
            expect(ptControlText, where).toHaveProperty([control.label]);
            expect(pt.label, where).toBe(ptControlText[control.label]);

            if (control.type === "number" && pt.type === "number") {
                expect(pt.min, where).toBe(control.min);
                if (control.hint) expect(pt.hint, where).toBe(ptControlText[control.hint]);
                if (control.hint) expect(ptControlText, where).toHaveProperty([control.hint]);
            }
            if (control.type === "select" && pt.type === "select") {
                control.options.forEach((option, j) => {
                    expect(pt.options[j].value, where).toBe(option.value);
                    expect(ptControlText, `${where} → ${option.value}`).toHaveProperty([option.label]);
                    expect(pt.options[j].label).toBe(ptControlText[option.label]);
                });
            }
        });
    }
});

test("unknown slug and unknown label fall back to English", () => {
    const unknown: Control = { key: "x", type: "toggle", label: "Zzz" };

    expect(entryDescription({ slug: "nope", description: "Hi" }, "pt")).toBe("Hi");
    expect(localizeControls([unknown], "pt")[0].label).toBe("Zzz");
});

test("localizing does not mutate the catalog", () => {
    const circle = findEntry("circle")!;
    const before = JSON.stringify(circle.controls);

    localizeControls(circle.controls, "pt");

    expect(JSON.stringify(circle.controls)).toBe(before);
});
