"use client";

import { Button } from "@/components/ui/Button";
import { htmlLang, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Reserve } from "@/lib/i18n/LocaleText";
import { usePlayback } from "./playback";

/** Pauses or resumes every looping preview on the page. */
export function PlaybackToggle({ size = "sm" }: { size?: "sm" | "md" }) {
    const { paused, toggle } = usePlayback();
    const locale = useLocale();
    // Every label in every language shares one cell: neither pausing nor
    // switching languages resizes the button.
    const variants = locales.flatMap((id) => {
        const { studio } = getDictionary(id);
        return [
            { id: `${id}-play`, lang: htmlLang[id], content: studio.playPreviews },
            { id: `${id}-pause`, lang: htmlLang[id], content: studio.pausePreviews },
        ];
    });

    return (
        <Button variant="ghost" size={size} onClick={toggle} aria-pressed={paused}>
            <Reserve variants={variants} active={`${locale}-${paused ? "play" : "pause"}`} align="center" />
        </Button>
    );
}
