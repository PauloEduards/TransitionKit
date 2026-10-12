"use client";

import { useEffect, useRef } from "react";

type Options = {
    /** Loop only while true (visible, allowed to animate). */
    active: boolean;
    /** True when no transition is running. */
    idle: boolean;
    /** Rest between runs, ms. */
    pauseMs?: number;
    /** Wait before the first run, ms. */
    startDelayMs?: number;
};

/** Replays `play` with a pause after each run, only while `active`. */
export function usePreviewLoop(play: () => void, { active, idle, pauseMs = 900, startDelayMs = 500 }: Options) {
    const playRef = useRef(play);
    const hasRun = useRef(false);

    useEffect(() => {
        playRef.current = play;
    });

    useEffect(() => {
        if (!active || !idle) return;

        const timeout = setTimeout(
            () => {
                hasRun.current = true;
                playRef.current();
            },
            hasRun.current ? pauseMs : startDelayMs,
        );

        return () => clearTimeout(timeout);
    }, [active, idle, pauseMs, startDelayMs]);

    useEffect(() => {
        if (!active) hasRun.current = false;
    }, [active]);
}
