import type { Metadata } from "next";
import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import { DocSection } from "@/components/docs/DocSection";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
    title: "Installation",
    description: "Add TransMotionKit page transitions to a Next.js App Router project with the shadcn CLI.",
};

const sections = [
    { id: "requirements", title: "Requirements" },
    { id: "install", title: "Install a transition" },
    { id: "provider", title: "Add the provider" },
    { id: "links", title: "Use links" },
    { id: "options", title: "Provider options" },
    { id: "performance", title: "Performance" },
    { id: "webgl", title: "WebGL transitions" },
    { id: "manual", title: "Manual installation" },
];

const layoutCode = `import { TransitionProvider } from "@/components/transmotionkit/runtime/TransitionProvider";
import draw from "@/components/transmotionkit/transitions/Draw";

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>
                <TransitionProvider transition={draw}>{children}</TransitionProvider>
            </body>
        </html>
    );
}`;

const linkCode = `import { TransitionLink } from "@/components/transmotionkit/runtime/TransitionLink";
import multiLine from "@/components/transmotionkit/transitions/MultiLine";

// Uses the provider's default transition
<TransitionLink href="/about">About</TransitionLink>

// Overrides the transition and its options for this link
<TransitionLink href="/work" transition={multiLine} options={{ quantity: 12, axis: "y" }}>
    Work
</TransitionLink>`;

const providerOptions = [
    ["transition", "required", "Default transition for every link."],
    ["options", "—", "Options for the default transition."],
    ["animateOnBack", "false", "Reveal the page on browser back/forward too."],
    ["reducedMotion", '"fade"', 'With reduced motion enabled: a short fade, or "none" for instant navigation.'],
    ["readyTimeout", "3000", "Longest wait (ms) for the next page before revealing anyway."],
];

export default function InstallationPage() {
    return (
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:px-8">
            <nav aria-label="On this page" className="hidden lg:block">
                <ul className="sticky top-24 space-y-2 text-sm">
                    {sections.map((section) => (
                        <li key={section.id}>
                            <a href={`#${section.id}`} className="text-text-muted transition-colors hover:text-text">
                                {section.title}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>

            <main className="min-w-0 max-w-3xl space-y-14 outline-none">
                <header className="space-y-3">
                    <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">Installation</h1>
                    <p className="text-lg leading-8 text-text-muted">
                        TransMotionKit copies transitions into your project as source files. Set it up once, then add
                        transitions whenever you need them.
                    </p>
                </header>

                <DocSection id="requirements" title="Requirements">
                    <ul className="list-disc space-y-1 pl-5">
                        <li>Next.js with the App Router</li>
                        <li>React 19</li>
                        <li>
                            The shadcn CLI, run with <code>npx</code> — no global install needed
                        </li>
                    </ul>
                    <p>
                        GSAP and <code>@gsap/react</code> are installed for you as dependencies.
                    </p>
                </DocSection>

                <DocSection id="install" title="Install a transition">
                    <p>
                        Pick a transition in the{" "}
                        <TransitionLink href="/transitions" className="text-accent underline-offset-4 hover:underline">
                            library
                        </TransitionLink>{" "}
                        and run its command. Swap <code>TS</code> for <code>JS</code> in the name for a JavaScript project.
                    </p>
                    <CodeBlock title="Terminal" code={`npx shadcn@latest add ${SITE.url}/r/Draw-TS.json`} />
                    <p>
                        The first install also adds the runtime to <code>components/transmotionkit/runtime</code>. Later
                        installs reuse it.
                    </p>
                </DocSection>

                <DocSection id="provider" title="Add the provider">
                    <p>
                        Wrap your app once in <code>app/layout.tsx</code>. The provider renders the overlay and waits for
                        the next page before revealing it.
                    </p>
                    <CodeBlock title="app/layout.tsx" code={layoutCode} />
                </DocSection>

                <DocSection id="links" title="Use links">
                    <p>
                        <code>TransitionLink</code> works like Next&apos;s <code>Link</code>. Ctrl/Cmd-click, new tabs,
                        external URLs and same-page links keep their normal behavior.
                    </p>
                    <CodeBlock title="page.tsx" code={linkCode} />
                </DocSection>

                <DocSection id="options" title="Provider options">
                    <div className="overflow-x-auto rounded-card border border-border">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-surface/60 text-text">
                                <tr>
                                    <th scope="col" className="px-4 py-3 font-medium">Prop</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Default</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Description</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {providerOptions.map(([prop, fallback, description]) => (
                                    <tr key={prop}>
                                        <td className="px-4 py-3 font-mono text-text">{prop}</td>
                                        <td className="px-4 py-3 font-mono text-text-muted">{fallback}</td>
                                        <td className="px-4 py-3">{description}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </DocSection>

                <DocSection id="performance" title="Performance">
                    <p>
                        Outside a transition the runtime costs nothing: no elements, timers or listeners. By default,
                        GSAP transitions animate at most 60 DOM or SVG elements and never animate layout properties.
                    </p>
                    <p>
                        Raising options like <code>quantity</code> or lowering <code>squareSize</code> adds elements and
                        costs more on low-end phones. That trade-off is yours to make.
                    </p>
                    <p>
                        WebGL transitions draw on a canvas, only while a transition runs, at a device pixel ratio of at
                        most 2 and at most 2.1 million pixels per frame. Nothing is kept alive afterwards.
                    </p>
                </DocSection>

                <DocSection id="webgl" title="WebGL transitions">
                    <p>
                        Transitions tagged WebGL are drawn by a shader and need WebGL2. Without it they fall back to a
                        fade, so navigation still works.
                    </p>
                    <p>
                        If shadcn asks to overwrite the runtime files, accept: WebGL transitions need the current
                        runtime.
                    </p>
                    <p>
                        With <code>fill: &quot;image&quot;</code>, serve the photo from the same origin as your site or
                        with CORS headers. If it cannot load, the transition plays in its colors instead.
                    </p>
                </DocSection>

                <DocSection id="manual" title="Manual installation">
                    <p>
                        Prefer not to use the CLI? Open a transition&apos;s Code tab, copy the source into{" "}
                        <code>components/transmotionkit/transitions</code>, copy the runtime files the same way, and
                        install <code>gsap</code> and <code>@gsap/react</code>.
                    </p>
                    <p>
                        WebGL transitions also need <code>stage.ts</code>, <code>glsl.ts</code> and{" "}
                        <code>shaderTransition.tsx</code> in <code>components/transmotionkit/webgl</code>. GSAP
                        transitions do not.
                    </p>
                    <p>
                        The source of these shared files is in{" "}
                        <a href="/r/runtime-TS.json" className="text-accent underline-offset-4 hover:underline">
                            runtime-TS.json
                        </a>{" "}
                        and{" "}
                        <a href="/r/webgl-TS.json" className="text-accent underline-offset-4 hover:underline">
                            webgl-TS.json
                        </a>
                        . For JavaScript, use the <code>-JS</code> files.
                    </p>
                </DocSection>
            </main>
        </div>
    );
}
