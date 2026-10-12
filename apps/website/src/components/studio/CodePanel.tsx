"use client";

import { useState } from "react";
import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";
import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { CodeBlock } from "@/components/ui/CodeBlock";
import { Tabs } from "@/components/ui/Tabs";
import { SITE } from "@/lib/site";
import { buildUsageSnippet } from "./usageSnippet";

type Lang = "TS" | "JS";

type Props = {
    entry: CatalogEntry;
    options: Record<string, unknown>;
    sources: Record<Lang, string>;
};

const LANGS = [
    { value: "TS", label: "TypeScript" },
    { value: "JS", label: "JavaScript" },
] as const;

const DEPENDENCIES = ["gsap", "@gsap/react"];

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <section className="space-y-3">
            <div>
                <h3 className="text-base font-semibold text-text">{title}</h3>
                {description && <p className="mt-1 text-sm text-text-muted">{description}</p>}
            </div>
            {children}
        </section>
    );
}

export function CodePanel({ entry, options, sources }: Props) {
    const [lang, setLang] = useState<Lang>("TS");
    const ext = lang === "TS" ? "tsx" : "jsx";
    const command = `npx shadcn@latest add ${SITE.url}/r/${entry.pascalName}-${lang}.json`;

    return (
        <div className="space-y-8">
            <Tabs tabs={LANGS} value={lang} onChange={setLang} label="Language" size="sm" />

            <Section
                title="Install"
                description="Adds this transition and, the first time, the TransMotionKit runtime to your project."
            >
                <CodeBlock title="Terminal" code={command} />
            </Section>

            <Section title="Use it" description="Reflects the options you changed in Customize.">
                <CodeBlock title={`page.${ext}`} code={buildUsageSnippet(entry, options)} />
                <p className="text-sm text-text-muted">
                    Wrap your app in <code className="font-mono text-text">TransitionProvider</code> once — see{" "}
                    <TransitionLink href="/get-started/installation" className="text-accent underline-offset-4 hover:underline">
                        Installation
                    </TransitionLink>
                    .
                </p>
            </Section>

            <Section title="Source" description="The file you own after installing. Edit anything.">
                <CodeBlock title={`${entry.pascalName}.${ext}`} code={sources[lang]} maxHeight="32rem" />
            </Section>

            <Section title="Dependencies">
                <ul className="flex flex-wrap gap-2">
                    {DEPENDENCIES.map((dep) => (
                        <li key={dep} className="rounded-pill border border-border px-3 py-1 font-mono text-xs text-text-muted">
                            {dep}
                        </li>
                    ))}
                </ul>
            </Section>
        </div>
    );
}
