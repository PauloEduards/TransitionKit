import { Button } from "@/components/ui/Button";
import { getServerDictionary } from "@/lib/i18n/getLocale";

export async function InstallTeaser() {
    const { home } = await getServerDictionary();

    return (
        <section aria-labelledby="install-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="space-y-5">
                    <h2 id="install-heading" className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                        {home.installHeading}
                    </h2>
                    <p className="max-w-md text-sm leading-6 text-text-muted">
                        {home.installIntro}
                    </p>
                    <Button href="/get-started/installation" variant="secondary">
                        {home.installGuide}
                    </Button>
                </div>

                <ol className="space-y-4">
                    {home.steps.map((step, index) => (
                        <li key={step.title} className="flex gap-5 rounded-card border border-border bg-surface/40 p-5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-accent/40 font-mono text-sm text-accent">
                                {index + 1}
                            </span>
                            <div>
                                <h3 className="font-medium text-text">{step.title}</h3>
                                <p className="mt-1 text-[13px] leading-5 text-text-muted">{step.body}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
