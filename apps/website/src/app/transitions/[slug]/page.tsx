import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EngineTag } from "@/components/library/EngineTag";
import { LibrarySidebar } from "@/components/library/LibrarySidebar";
import { RelatedTransitions } from "@/components/library/RelatedTransitions";
import { Button } from "@/components/ui/Button";
import { catalog, categoryLabel, findEntry } from "@/lib/catalog";
import { getLocale } from "@/lib/i18n/getLocale";
import { LocaleText } from "@/lib/i18n/LocaleText";
import { entryDescription } from "@/lib/i18n/transitionCopy";
import { readTransitionSources } from "@/lib/sources";
import { TransitionStudio } from "./TransitionStudio";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return catalog.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const entry = findEntry((await params).slug);
    if (!entry) return {};

    const description = entryDescription(entry, await getLocale());
    return {
        title: entry.name,
        description,
        openGraph: { title: entry.name, description },
    };
}

export default async function TransitionPage({ params }: Props) {
    const { slug } = await params;
    const entry = findEntry(slug);
    if (!entry) notFound();

    const [sources, locale] = await Promise.all([readTransitionSources(entry.pascalName), getLocale()]);

    // Sidebar against the left edge; the page centered in the space beside it.
    return (
        <div className="grid gap-10 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8">
            <div className="hidden lg:block">
                <LibrarySidebar current={entry.slug} />
            </div>

            <main className="mx-auto w-full min-w-0 max-w-6xl space-y-6 outline-none">
                <header className="space-y-1.5">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <p className="text-sm text-text-subtle">{categoryLabel(entry.category)}</p>
                            <EngineTag engine={entry.engine} focusable />
                        </div>
                        <Button href="/transitions" variant="ghost" size="sm" className="lg:hidden">
                            <LocaleText locale={locale} align="center" render={(d) => d.library.allTransitions} />
                        </Button>
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">{entry.name}</h1>
                    <p className="max-w-2xl text-[13px] leading-5 text-text-muted">
                        <LocaleText locale={locale} block render={(_, id) => entryDescription(entry, id)} />
                    </p>
                </header>

                <TransitionStudio slug={entry.slug} sources={sources} />

                <div className="pt-6">
                    <RelatedTransitions slug={entry.slug} category={entry.category} />
                </div>
            </main>
        </div>
    );
}
