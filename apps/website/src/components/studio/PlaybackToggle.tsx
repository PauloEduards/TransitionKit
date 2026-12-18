"use client";

import { Button } from "@/components/ui/Button";
import { useDictionary } from "@/lib/i18n/LocaleProvider";
import { usePlayback } from "./playback";

/** Pauses or resumes every looping preview on the page. */
export function PlaybackToggle({ size = "sm" }: { size?: "sm" | "md" }) {
    const { paused, toggle } = usePlayback();
    const { studio } = useDictionary();

    return (
        <Button variant="ghost" size={size} onClick={toggle} aria-pressed={paused}>
            {paused ? studio.playPreviews : studio.pausePreviews}
        </Button>
    );
}
