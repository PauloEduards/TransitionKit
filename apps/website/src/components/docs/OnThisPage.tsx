"use client";

import { useEffect, useState } from "react";

import { cx } from "@/lib/cx";

type Section = { id: string; title: string };

// A section becomes current once its heading reaches the upper part of the screen
// (40% of the viewport, never above the sticky header).
const activationLine = () => Math.max(140, window.innerHeight * 0.4);

function currentSection(sections: Section[]): string {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) return sections[sections.length - 1].id;

    const line = activationLine();

    // A section jumped to from this nav wins while it sits at the top, even when it is
    // too short to push the next heading below the line.
    const target = sections.find(({ id }) => `#${id}` === window.location.hash);
    const targetTop = target && document.getElementById(target.id)?.getBoundingClientRect().top;
    if (target && targetTop !== undefined && targetTop >= -8 && targetTop <= 160) return target.id;

    let current = sections[0].id;
    for (const { id } of sections) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) current = id;
    }
    return current;
}

/** "On this page" list that highlights the section being read. */
export function OnThisPage({ sections, label }: { sections: Section[]; label: string }) {
    const [active, setActive] = useState(sections[0]?.id);

    useEffect(() => {
        if (sections.length === 0) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            setActive(currentSection(sections));
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
        };
    }, [sections]);

    return (
        <nav aria-label={label} className="hidden lg:block">
            <div className="sticky top-24">
                <p className="mb-3 text-xs font-medium text-text-subtle">{label}</p>
                <ul className="border-l border-border text-sm">
                    {sections.map((section) => {
                        const current = section.id === active;
                        return (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    aria-current={current ? "location" : undefined}
                                    className={cx(
                                        "-ml-px block border-l py-1.5 pl-3 transition-colors duration-(--duration-fast)",
                                        current
                                            ? "border-accent font-medium text-text"
                                            : "border-transparent text-text-muted hover:border-text-subtle hover:text-text",
                                    )}
                                >
                                    {section.title}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </nav>
    );
}
