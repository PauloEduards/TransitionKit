import { Button } from "@/components/ui/Button";
import { getServerDictionary } from "@/lib/i18n/getLocale";

export default async function NotFound() {
    const { notFound } = await getServerDictionary();

    return (
        <main className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-32 outline-none sm:px-6 lg:px-8">
            <p className="font-mono text-sm text-text-subtle">404</p>
            <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">{notFound.title}</h1>
            <p className="max-w-md text-base leading-7 text-text-muted">
                {notFound.body}
            </p>
            <Button href="/transitions">{notFound.cta}</Button>
        </main>
    );
}
