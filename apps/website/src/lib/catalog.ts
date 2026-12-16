import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";

import { catalog, categories } from "@/generated/catalog";

export { catalog, categories };

export function findEntry(slug: string): CatalogEntry | undefined {
    return catalog.find((entry) => entry.slug === slug);
}

/** The options the site shows: the transition's defaults plus its preview-only extras. */
export function previewDefaults(
    entry: Pick<CatalogEntry, "defaults" | "previewOptions">,
): Record<string, unknown> {
    return { ...entry.defaults, ...entry.previewOptions };
}

/** Sentence-case label for a category id ("lines" → "Lines"). */
export function categoryLabel(category: string): string {
    return category.charAt(0).toUpperCase() + category.slice(1);
}
