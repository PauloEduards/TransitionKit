import type { ReactNode } from "react";

export function DocSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return (
        <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 space-y-3">
            <h2 id={`${id}-heading`} className="text-xl font-semibold tracking-tight text-text">
                {title}
            </h2>
            <div className="space-y-2.5 text-sm leading-6 text-text-muted [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-text">
                {children}
            </div>
        </section>
    );
}
