import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { catalog, categories, categoryLabel } from "@/lib/catalog";

export function CategoryStrip() {
    return (
        <section aria-labelledby="types-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="border-t border-border/60 pt-14">
                <h2 id="types-heading" className="text-2xl font-semibold tracking-tight text-text">
                    Browse by type
                </h2>
                <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
                    {categories.map((category) => (
                        <div key={category} className="space-y-2">
                            <dt className="text-sm text-text-subtle">{categoryLabel(category)}</dt>
                            {catalog
                                .filter((entry) => entry.category === category)
                                .map((entry) => (
                                    <dd key={entry.slug}>
                                        <TransitionLink
                                            href={`/transitions/${entry.slug}`}
                                            className="text-lg text-text transition-colors duration-(--duration-fast) hover:text-accent"
                                        >
                                            {entry.name}
                                        </TransitionLink>
                                    </dd>
                                ))}
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
