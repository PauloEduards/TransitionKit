import type { Metadata } from "next";

import { LibraryGrid } from "@/components/library/LibraryGrid";
import { catalog } from "@/lib/catalog";
import { getLocale, getServerDictionary } from "@/lib/i18n/getLocale";
import { LocaleText } from "@/lib/i18n/LocaleText";

export async function generateMetadata(): Promise<Metadata> {
    const { library } = await getServerDictionary();
    return { title: library.title, description: library.metaDescription };
}

export default async function LibraryPage() {
    const locale = await getLocale();

    return (
        <main className="mx-auto max-w-7xl space-y-8 px-4 py-12 outline-none sm:px-6 lg:px-8">
            <header className="max-w-2xl space-y-3">
                <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">
                    <LocaleText locale={locale} render={(d) => d.library.title} />
                </h1>
                <p className="text-sm leading-6 text-text-muted">
                    <LocaleText locale={locale} block render={(d) => d.library.intro(catalog.length)} />
                </p>
            </header>

            <LibraryGrid />
        </main>
    );
}
