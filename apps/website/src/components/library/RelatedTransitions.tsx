
import { catalog, categoryLabel } from "@/lib/catalog";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/getLocale";
import { LocaleText } from "@/lib/i18n/LocaleText";
import { entryDescription } from "@/lib/i18n/transitionCopy";
import { EntryLink } from "./EntryLink";

export async function RelatedTransitions({ slug, category }: { slug: string; category: string }) {
    const sameCategory = catalog.filter((entry) => entry.category === category && entry.slug !== slug);
    const related = (sameCategory.length ? sameCategory : catalog.filter((entry) => entry.slug !== slug)).slice(0, 3);

    if (related.length === 0) return null;

    const locale = await getLocale();
    const { library } = getDictionary(locale);

    return (
        <section aria-labelledby="related-heading" className="space-y-4">
            <h2 id="related-heading" className="text-base font-semibold text-text">
                {sameCategory.length ? library.moreIn(categoryLabel(category)) : library.more}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-3">
                {related.map((entry) => (
                    <li key={entry.slug}>
                        <EntryLink
                            slug={entry.slug}
                            className="block h-full rounded-card border border-border p-4 transition-colors duration-(--duration-fast) hover:border-text-subtle hover:bg-surface/50"
                        >
                            <span className="block font-medium text-text">{entry.name}</span>
                            <span className="mt-1 block text-[13px] leading-5 text-text-muted">
                                <LocaleText
                                    locale={locale}
                                    block
                                    itemClassName="line-clamp-2"
                                    render={(_, id) => entryDescription(entry, id)}
                                />
                            </span>
                        </EntryLink>
                    </li>
                ))}
            </ul>
        </section>
    );
}
