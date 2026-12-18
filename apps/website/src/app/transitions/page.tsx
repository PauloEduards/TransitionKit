import type { Metadata } from "next";

import { LibraryGrid } from "@/components/library/LibraryGrid";
import { catalog } from "@/lib/catalog";
import { getServerDictionary } from "@/lib/i18n/getLocale";

export async function generateMetadata(): Promise<Metadata> {
    const { library } = await getServerDictionary();
    return { title: library.title, description: library.metaDescription };
}

export default async function LibraryPage() {
    const { library } = await getServerDictionary();

    return (
        <main className="mx-auto max-w-7xl space-y-8 px-4 py-12 outline-none sm:px-6 lg:px-8">
            <header className="max-w-2xl space-y-3">
                <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">{library.title}</h1>
                <p className="text-base leading-7 text-text-muted">
                    {library.intro(catalog.length)}
                </p>
            </header>

            <LibraryGrid />
        </main>
    );
}
