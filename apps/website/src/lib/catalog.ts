import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";

import { catalog, categories } from "@/generated/catalog";

export { catalog, categories };

export function findEntry(slug: string): CatalogEntry | undefined {
    return catalog.find((entry) => entry.slug === slug);
}

/** Sentence-case label for a category id ("lines" → "Lines"). */
export function categoryLabel(category: string): string {
    return category.charAt(0).toUpperCase() + category.slice(1);
}
