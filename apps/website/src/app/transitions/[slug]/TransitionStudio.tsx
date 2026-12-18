"use client";

import { useMemo, useRef, useState, type MouseEvent } from "react";

import { CodePanel } from "@/components/studio/CodePanel";
import { CustomizePanel } from "@/components/studio/CustomizePanel";
import { FullscreenDemo, type DemoRun } from "@/components/studio/FullscreenDemo";
import { usePlayback } from "@/components/studio/playback";
import { PlaybackToggle } from "@/components/studio/PlaybackToggle";
import { PreviewStage } from "@/components/studio/PreviewStage";
import { useInView } from "@/components/studio/useInView";
import { Button } from "@/components/ui/Button";
import { tabIds, Tabs } from "@/components/ui/Tabs";
import { findEntry, previewDefaults } from "@/lib/catalog";
import { useDictionary, useLocale } from "@/lib/i18n/LocaleProvider";
import { LocaleText } from "@/lib/i18n/LocaleText";
import { localizeControls } from "@/lib/i18n/transitionCopy";

type View = "preview" | "code";


const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export function TransitionStudio({ slug, sources }: { slug: string; sources: { TS: string; JS: string } }) {
    const entry = findEntry(slug);
    const [view, setView] = useState<View>("preview");
    const [options, setOptions] = useState(() => clone(entry ? previewDefaults(entry) : {}));
    const [demo, setDemo] = useState<DemoRun | null>(null);
    const [loadingDemo, setLoadingDemo] = useState(false);
    const runs = useRef(0);
    const stageRef = useRef<HTMLDivElement>(null);
    const visible = useInView(stageRef, 0.2);
    const { paused } = usePlayback();
    const locale = useLocale();
    const { studio } = useDictionary();
    const views = [
        { value: "preview", label: <LocaleText locale={locale} align="center" render={(d) => d.studio.preview} /> },
        { value: "code", label: <LocaleText locale={locale} align="center" render={(d) => d.studio.code} /> },
    ] as const;
    const controls = useMemo(() => (entry ? localizeControls(entry.controls, locale) : []), [entry, locale]);

    if (!entry) return null;

    const changed = JSON.stringify(options) !== JSON.stringify(previewDefaults(entry));
    const busy = loadingDemo || demo !== null;

    const play = async (event: MouseEvent<HTMLButtonElement>) => {
        // Keyboard activation has no pointer position: start from the screen center.
        const origin = event.detail > 0 ? { x: event.clientX, y: event.clientY } : undefined;
        const snapshot = clone(options);

        setLoadingDemo(true);
        try {
            const { default: definition } = await entry.load();
            setDemo({ id: ++runs.current, definition, options: snapshot, origin });
        } catch (error) {
            console.error("[TransitionKit] could not load the transition to play it.", error);
        } finally {
            setLoadingDemo(false);
        }
    };

    return (
        <div className="space-y-4">
            <Tabs tabs={views} value={view} onChange={setView} label={studio.viewLabel} idPrefix="studio" />

            <div
                ref={stageRef}
                role="tabpanel"
                id={tabIds("studio", view).panel}
                aria-labelledby={tabIds("studio", view).tab}
                className="space-y-8"
            >
                {view === "preview" ? (
                    <>
                        {/* Capped by viewport height so the card and its controls fit on screen together. */}
                        <div className="mx-auto w-full space-y-3 lg:max-w-[max(32rem,calc((100dvh-19rem)*16/9))]">
                            <PreviewStage
                                entry={entry}
                                options={options}
                                autoplay={visible && !paused && !demo}
                            />
                            <div className="flex flex-wrap items-center justify-center gap-2">
                                <PlaybackToggle />
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={!changed}
                                    onClick={() => setOptions(clone(previewDefaults(entry)))}
                                >
                                    <LocaleText locale={locale} align="center" render={(d) => d.studio.reset} />
                                </Button>
                                <Button
                                    variant="primary"
                                    size="sm"
                                    disabled={busy}
                                    onClick={play}
                                    title={studio.playTitle}
                                >
                                    <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3 fill-current">
                                        <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.7-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5Z" />
                                    </svg>
                                    <LocaleText locale={locale} render={(d) => d.studio.play} />
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h2 className="text-base font-semibold text-text">{studio.customize}</h2>
                            <CustomizePanel
                                controls={controls}
                                values={options}
                                defaults={entry.defaults}
                                onChange={setOptions}
                            />
                        </div>
                    </>
                ) : (
                    <CodePanel entry={entry} options={options} sources={sources} />
                )}
            </div>

            {demo && <FullscreenDemo key={demo.id} run={demo} onDone={() => setDemo(null)} />}
        </div>
    );
}
