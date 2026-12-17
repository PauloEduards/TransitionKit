import type { Metadata } from "next";

import { LibraryGrid } from "@/components/library/LibraryGrid";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = {
    title: "Library",
    description: "Every TransMotionKit page transition, previewed live. Open one to customize it and copy the code.",
};

export default function LibraryPage() {
    return (
        <main className="mx-auto max-w-7xl space-y-10 px-4 py-14 outline-none sm:px-6 lg:px-8">
            <header className="max-w-2xl space-y-3">
                <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">Library</h1>
                <p className="text-base leading-7 text-text-muted">
                    {catalog.length} page transitions, previewed live. Open one to tune its values and copy the code.
                </p>
            </header>

            <LibraryGrid />
        </main>
    );
}
