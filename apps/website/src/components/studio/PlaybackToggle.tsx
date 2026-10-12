"use client";

import { Button } from "@/components/ui/Button";
import { usePlayback } from "./playback";

/** Pauses or resumes every looping preview on the page. */
export function PlaybackToggle({ size = "sm" }: { size?: "sm" | "md" }) {
    const { paused, toggle } = usePlayback();

    return (
        <Button variant="ghost" size={size} onClick={toggle} aria-pressed={paused}>
            {paused ? "Play previews" : "Pause previews"}
        </Button>
    );
}
