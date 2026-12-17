"use client";

import { useRef, useState } from "react";

import { CodePanel } from "@/components/studio/CodePanel";
import { CustomizePanel } from "@/components/studio/CustomizePanel";
import { usePlayback } from "@/components/studio/playback";
import { PlaybackToggle } from "@/components/studio/PlaybackToggle";
import { PreviewStage } from "@/components/studio/PreviewStage";
import { useInView } from "@/components/studio/useInView";
import { Button } from "@/components/ui/Button";
import { tabIds, Tabs } from "@/components/ui/Tabs";
import { findEntry, previewDefaults } from "@/lib/catalog";

type View = "preview" | "code";

const VIEWS = [
    { value: "preview", label: "Preview" },
    { value: "code", label: "Code" },
] as const;

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export function TransitionStudio({ slug, sources }: { slug: string; sources: { TS: string; JS: string } }) {
    const entry = findEntry(slug);
    const [view, setView] = useState<View>("preview");
    const [options, setOptions] = useState(() => clone(entry ? previewDefaults(entry) : {}));
    const [replayKey, setReplayKey] = useState(0);
    const stageRef = useRef<HTMLDivElement>(null);
    const visible = useInView(stageRef, 0.2);
    const { paused } = usePlayback();

    if (!entry) return null;

    const changed = JSON.stringify(options) !== JSON.stringify(previewDefaults(entry));

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs tabs={VIEWS} value={view} onChange={setView} label="Transition view" idPrefix="studio" />

                {view === "preview" && (
                    <div className="flex gap-2">
                        <PlaybackToggle />
                        <Button variant="ghost" size="sm" disabled={!changed} onClick={() => setOptions(clone(previewDefaults(entry)))}>
                            Reset
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => setReplayKey((key) => key + 1)}>
                            Replay
                        </Button>
                    </div>
                )}
            </div>

            <div
                ref={stageRef}
                role="tabpanel"
                id={tabIds("studio", view).panel}
                aria-labelledby={tabIds("studio", view).tab}
                className="space-y-6"
            >
                {view === "preview" ? (
                    <>
                        <PreviewStage entry={entry} options={options} autoplay={visible && !paused} replayKey={replayKey} />
                        <div className="space-y-3">
                            <h2 className="text-lg font-semibold text-text">Customize</h2>
                            <CustomizePanel
                                controls={entry.controls}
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
        </div>
    );
}
