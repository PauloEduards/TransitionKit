import type { Metadata } from "next";
import type { ReactNode } from "react";

import { DocSection } from "@/components/docs/DocSection";
import { OnThisPage } from "@/components/docs/OnThisPage";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { htmlLang, locales } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/getLocale";
import { Reserve } from "@/lib/i18n/LocaleText";
import { SITE } from "@/lib/site";
import { installationCopy, sectionIds, type InstallationCopy, type ProviderProp } from "./copy";

export async function generateMetadata(): Promise<Metadata> {
    const copy = installationCopy[await getLocale()];
    return { title: copy.title, description: copy.metaDescription };
}

const layoutCode = `import { TransitionProvider } from "@/components/transitionkit/runtime/TransitionProvider";
import draw from "@/components/transitionkit/transitions/Draw";

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>
                <TransitionProvider transition={draw}>{children}</TransitionProvider>
            </body>
        </html>
    );
}`;

const linkCode = `import { TransitionLink } from "@/components/transitionkit/runtime/TransitionLink";
import multiLine from "@/components/transitionkit/transitions/MultiLine";

// Uses the provider's default transition
<TransitionLink href="/about">About</TransitionLink>

// Overrides the transition and its options for this link
<TransitionLink href="/work" transition={multiLine} options={{ quantity: 12, axis: "y" }}>
    Work
</TransitionLink>`;

// Prop names and defaults are code: the same in every language.
const providerOptions: [ProviderProp, string][] = [
    ["transition", "required"],
    ["options", "—"],
    ["animateOnBack", "false"],
    ["reducedMotion", '"fade"'],
    ["readyTimeout", "3000"],
];

export default async function InstallationPage() {
    const locale = await getLocale();
    const copy = installationCopy[locale];
    // Every text takes the room of its longest translation, so nothing on the
    // page moves when the language changes.
    const stable = (pick: (c: InstallationCopy) => string) => (
        <Reserve
            active={locale}
            variants={locales.map((id) => ({ id, lang: htmlLang[id], content: pick(installationCopy[id]) }))}
        />
    );
    const prose = (pick: (c: InstallationCopy) => ReactNode) => (
        <Reserve
            as="div"
            block
            itemClassName="space-y-2"
            active={locale}
            variants={locales.map((id) => ({ id, lang: htmlLang[id], content: pick(installationCopy[id]) }))}
        />
    );
    const sections = sectionIds.map((id) => ({ id, title: copy.sectionTitles[id] }));
    const t = copy.sectionTitles;

    // Sidebar against the left edge; the guide centered in the space beside it.
    return (
        <div className="grid gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:px-8">
            <OnThisPage sections={sections} label={copy.onThisPage} />

            <main className="mx-auto w-full min-w-0 max-w-2xl space-y-10 outline-none">
                <header className="space-y-3">
                    <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">{copy.title}</h1>
                    <p className="text-sm leading-6 text-text-muted">{stable((c) => c.intro)}</p>
                </header>

                <DocSection id="requirements" title={t.requirements}>
                    {prose((c) => c.requirements)}
                </DocSection>

                <DocSection id="install" title={t.install}>
                    {prose((c) => c.install.before)}
                    <CodeBlock title="Terminal" code={`npx shadcn@latest add ${SITE.url}/r/Draw-TS.json`} />
                    {prose((c) => c.install.after)}
                </DocSection>

                <DocSection id="provider" title={t.provider}>
                    {prose((c) => c.provider)}
                    <CodeBlock title="app/layout.tsx" code={layoutCode} />
                </DocSection>

                <DocSection id="links" title={t.links}>
                    {prose((c) => c.links)}
                    <CodeBlock title="page.tsx" code={linkCode} />
                </DocSection>

                <DocSection id="options" title={t.options}>
                    <div className="overflow-x-auto rounded-card border border-border">
                        <table className="w-full text-left text-[13px] leading-5">
                            <thead className="bg-surface/60 text-text">
                                <tr>
                                    <th scope="col" className="px-4 py-3 font-medium">{stable((c) => c.table.prop)}</th>
                                    <th scope="col" className="px-4 py-3 font-medium">{stable((c) => c.table.default)}</th>
                                    <th scope="col" className="px-4 py-3 font-medium">{stable((c) => c.table.description)}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {providerOptions.map(([prop, fallback]) => (
                                    <tr key={prop}>
                                        <td className="px-4 py-3 font-mono text-text">{prop}</td>
                                        <td className="px-4 py-3 font-mono text-text-muted">{fallback}</td>
                                        <td className="px-4 py-3">{stable((c) => c.providerOptions[prop])}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </DocSection>

                <DocSection id="performance" title={t.performance}>
                    {prose((c) => c.performance)}
                </DocSection>

                <DocSection id="webgl" title={t.webgl}>
                    {prose((c) => c.webgl)}
                </DocSection>

                <DocSection id="manual" title={t.manual}>
                    {prose((c) => c.manual)}
                </DocSection>
            </main>
        </div>
    );
}
