import type { ReactNode } from "react";

export function DocSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
    return (
        <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 space-y-4">
            <h2 id={`${id}-heading`} className="text-2xl font-semibold tracking-tight text-text">
                {title}
            </h2>
            <div className="space-y-4 text-base leading-7 text-text-muted [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-text">
                {children}
            </div>
        </section>
    );
}
