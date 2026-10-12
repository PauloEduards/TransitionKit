import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { catalog, categoryLabel } from "@/lib/catalog";

export function RelatedTransitions({ slug, category }: { slug: string; category: string }) {
    const sameCategory = catalog.filter((entry) => entry.category === category && entry.slug !== slug);
    const related = (sameCategory.length ? sameCategory : catalog.filter((entry) => entry.slug !== slug)).slice(0, 3);

    if (related.length === 0) return null;

    return (
        <section aria-labelledby="related-heading" className="space-y-4">
            <h2 id="related-heading" className="text-lg font-semibold text-text">
                {sameCategory.length ? "More in " + categoryLabel(category) : "More transitions"}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-3">
                {related.map((entry) => (
                    <li key={entry.slug}>
                        <TransitionLink
                            href={`/transitions/${entry.slug}`}
                            className="block h-full rounded-card border border-border p-4 transition-colors duration-(--duration-fast) hover:border-text-subtle hover:bg-surface/50"
                        >
                            <span className="block font-medium text-text">{entry.name}</span>
                            <span className="mt-1 line-clamp-2 block text-sm text-text-muted">{entry.description}</span>
                        </TransitionLink>
                    </li>
                ))}
            </ul>
        </section>
    );
}
