import { expect, test } from "vitest";
import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";

import { buildUsageSnippet } from "./usageSnippet";

const entry: Pick<CatalogEntry, "pascalName" | "slug" | "defaults"> = {
    slug: "multi-line",
    pascalName: "MultiLine",
    defaults: {
        colors: ["#22D3EE", "#8B5CF6", "#0E7490"],
        quantity: 16,
        axis: "x",
        returnTrip: false,
    },
};

test("imports TransitionLink and the transition from the installed paths", () => {
    const snippet = buildUsageSnippet(entry, entry.defaults);

    expect(snippet).toContain(
        'import { TransitionLink } from "@/components/transmotionkit/runtime/TransitionLink";',
    );
    expect(snippet).toContain('import multiLine from "@/components/transmotionkit/transitions/MultiLine";');
    expect(snippet).toContain("transition={multiLine}");
});

test("snippet omits options equal to defaults", () => {
    expect(buildUsageSnippet(entry, { ...entry.defaults })).not.toContain("options=");
});

test("snippet lists only changed options", () => {
    const snippet = buildUsageSnippet(entry, { ...entry.defaults, quantity: 12, returnTrip: true });

    expect(snippet).toContain("quantity: 12");
    expect(snippet).toContain("returnTrip: true");
    expect(snippet).not.toContain("axis");
});

test("snippet serializes changed array colors", () => {
    const snippet = buildUsageSnippet(entry, {
        ...entry.defaults,
        colors: ["#FF0000", "#8B5CF6", "#0E7490"],
    });

    expect(snippet).toContain('colors: ["#FF0000", "#8B5CF6", "#0E7490"]');
});

test("string options are quoted", () => {
    expect(buildUsageSnippet(entry, { ...entry.defaults, axis: "y" })).toContain('axis: "y"');
});
