import { Button } from "@/components/ui/Button";
import { getLocale } from "@/lib/i18n/getLocale";
import { LocaleText } from "@/lib/i18n/LocaleText";
import { SITE } from "@/lib/site";
import { DotGrid } from "./DotGrid";
import { HeroShowcase } from "./HeroShowcase";

function StarIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 fill-current">
            <path d="M8 .9a.6.6 0 0 1 .54.33l1.84 3.74 4.12.6a.6.6 0 0 1 .33 1.02l-2.98 2.9.7 4.1a.6.6 0 0 1-.87.64L8 12.29l-3.68 1.94a.6.6 0 0 1-.87-.63l.7-4.1L1.17 6.6a.6.6 0 0 1 .33-1.03l4.12-.6L7.46 1.24A.6.6 0 0 1 8 .9Z" />
        </svg>
    );
}

/** Title and call to action in one row, the live stage under them. */
export async function Hero() {
    const locale = await getLocale();

    return (
        <section className="relative isolate overflow-hidden">
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
            >
                <DotGrid />
            </div>

            <div className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pb-24">
                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end lg:gap-16">
                    <h1 className="text-[clamp(2.75rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-text">
                        <LocaleText
                            locale={locale}
                            block
                            render={({ home }) => (
                                <>
                                    {home.titleBefore}
                                    <span className="text-accent">{home.titleAccent}</span>
                                    {home.titleAfter}
                                </>
                            )}
                        />
                    </h1>

                    <div className="space-y-6">
                        <p className="max-w-md text-[15px] leading-6 text-text-muted">
                            <LocaleText locale={locale} block render={(d) => d.home.intro} />
                        </p>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Button href="/transitions">
                                <LocaleText locale={locale} align="center" render={(d) => d.home.browse} />
                            </Button>
                            <Button href={SITE.github} variant="secondary">
                                <StarIcon />
                                <LocaleText locale={locale} render={(d) => d.home.star} />
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="mt-12 lg:mt-14">
                    <HeroShowcase />
                </div>
            </div>
        </section>
    );
}
