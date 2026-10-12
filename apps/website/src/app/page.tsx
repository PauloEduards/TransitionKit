import { SITE } from "@/lib/site";

// Placeholder until the Home page is built.
export default function Home() {
    return (
        <main className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <h1 className="text-5xl font-semibold tracking-tight">{SITE.tagline}</h1>
        </main>
    );
}
