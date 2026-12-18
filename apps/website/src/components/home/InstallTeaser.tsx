import { Button } from "@/components/ui/Button";
import { getLocale } from "@/lib/i18n/getLocale";
import { LocaleText } from "@/lib/i18n/LocaleText";

// Each step shows its code, the same in every language.
const STEP_CODE = [
    "npx shadcn@latest add …/Draw-TS.json",
    "<TransitionProvider transition={draw}>",
    '<TransitionLink href="/about">',
];

export async function InstallTeaser() {
    const locale = await getLocale();

    return (
        <section aria-labelledby="install-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="space-y-5">
                    <h2 id="install-heading" className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                        <LocaleText locale={locale} block render={(d) => d.home.installHeading} />
                    </h2>
                    <Button href="/get-started/installation" variant="secondary">
                        <LocaleText locale={locale} align="center" render={(d) => d.home.installGuide} />
                    </Button>
                </div>

                <ol className="space-y-4">
                    {STEP_CODE.map((code, index) => (
                        <li key={index} className="flex items-center gap-5 rounded-card border border-border bg-surface/40 p-5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-accent/40 font-mono text-sm text-accent">
                                {index + 1}
                            </span>
                            <div className="min-w-0">
                                <h3 className="font-medium text-text">
                                    <LocaleText locale={locale} block render={(d) => d.home.steps[index]} />
                                </h3>
                                <code className="mt-1 block truncate font-mono text-xs leading-5 text-text-muted">{code}</code>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
