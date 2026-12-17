import { Button } from "@/components/ui/Button";

export default function NotFound() {
    return (
        <main className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-32 outline-none sm:px-6 lg:px-8">
            <p className="font-mono text-sm text-text-subtle">404</p>
            <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">This page doesn&apos;t exist.</h1>
            <p className="max-w-md text-base leading-7 text-text-muted">
                The link may be outdated. Every transition lives in the library.
            </p>
            <Button href="/transitions">Go to the library</Button>
        </main>
    );
}
