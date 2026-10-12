import { Button } from "@/components/ui/Button";

const steps = [
    {
        title: "Install a transition",
        body: "One shadcn command copies the transition — in TypeScript or JavaScript — plus the small runtime the first time.",
    },
    {
        title: "Add the provider",
        body: "Wrap your app in TransitionProvider once, in app/layout.tsx, and pick the default transition.",
    },
    {
        title: "Swap your links",
        body: "Use TransitionLink where you use Link. Override the transition or its options per link.",
    },
];

export function InstallTeaser() {
    return (
        <section aria-labelledby="install-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="space-y-5">
                    <h2 id="install-heading" className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
                        Install the source you need
                    </h2>
                    <p className="max-w-md text-base leading-7 text-text-muted">
                        No package to keep updated. Each transition lands in your project as a readable file, with GSAP
                        as its only dependency.
                    </p>
                    <Button href="/get-started/installation" variant="secondary">
                        Read the installation guide
                    </Button>
                </div>

                <ol className="space-y-4">
                    {steps.map((step, index) => (
                        <li key={step.title} className="flex gap-5 rounded-card border border-border bg-surface/40 p-5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-accent/40 font-mono text-sm text-accent">
                                {index + 1}
                            </span>
                            <div>
                                <h3 className="font-medium text-text">{step.title}</h3>
                                <p className="mt-1 text-sm leading-6 text-text-muted">{step.body}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
