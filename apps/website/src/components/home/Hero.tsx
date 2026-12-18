import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { getServerDictionary } from "@/lib/i18n/getLocale";
import { SITE } from "@/lib/site";
import { DotGrid } from "./DotGrid";
import { HeroShowcase } from "./HeroShowcase";

export async function Hero() {
    const { home } = await getServerDictionary();
    const command = `npx shadcn@latest add ${SITE.url}/r/Draw-TS.json`;

    return (
        <section className="relative isolate overflow-hidden">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_60%_at_60%_40%,black,transparent)]"
            >
                <DotGrid />
            </div>

            <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-24 pt-16 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:px-8 lg:pb-32 lg:pt-24">
                <div className="space-y-8">
                    <h1 className="text-[clamp(2.75rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-text">
                        {home.titleBefore}
                        <span className="text-accent">{home.titleAccent}</span>
                        {home.titleAfter}
                    </h1>
                    <p className="max-w-md text-lg leading-8 text-text-muted">
                        {home.intro}
                    </p>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Button href="/transitions">{home.browse}</Button>
                        <div className="flex h-11 min-w-0 items-center gap-3 rounded-pill border border-border bg-surface/60 pl-4 pr-1.5">
                            <code className="truncate font-mono text-xs text-text-muted">npx shadcn add …/Draw-TS.json</code>
                            <CopyButton text={command} className="rounded-pill" />
                        </div>
                    </div>
                </div>

                <HeroShowcase />
            </div>
        </section>
    );
}
