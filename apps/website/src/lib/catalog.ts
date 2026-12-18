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

/**
 * Card-only overrides. A card is a fraction of the viewport the transition is
 * tuned for, so sizes in px need shrinking to keep the same look.
 */
const cardOverrides: Record<string, Record<string, unknown>> = {
    // 80px squares on a ~400px card is a 5×3 grid; 28px keeps the wave readable.
    "square-fill": { squareSize: 28 },
};

/** Options for small library cards: the site preview options plus card-size tweaks. */
export function cardPreviewOptions(
    entry: Pick<CatalogEntry, "slug" | "defaults" | "previewOptions">,
): Record<string, unknown> {
    return { ...previewDefaults(entry), ...cardOverrides[entry.slug] };
}

/** Sentence-case label for a category id ("lines" → "Lines"). */
export function categoryLabel(category: string): string {
    return category.charAt(0).toUpperCase() + category.slice(1);
}
