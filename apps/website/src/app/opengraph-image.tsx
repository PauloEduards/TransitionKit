import { ImageResponse } from "next/og";

import { SITE } from "@/lib/site";

export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Token values inlined: ImageResponse can't read CSS variables.
const BG = "#1a1d23";
const TEXT = "#f1f5f9";
const MUTED = "#94a3b8";
const BARS = ["#22d3ee", "#8b5cf6", "#0e7490"];

export default function OpenGraphImage() {
    return new ImageResponse(
        (
            <div style={{ display: "flex", width: "100%", height: "100%", background: BG }}>
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, width: 720 }}>
                    <div style={{ fontSize: 40, fontWeight: 600, color: TEXT }}>{SITE.name}</div>
                    <div style={{ marginTop: 24, fontSize: 64, fontWeight: 700, lineHeight: 1.05, color: TEXT }}>
                        {SITE.tagline}
                    </div>
                    <div style={{ marginTop: 24, fontSize: 28, color: MUTED }}>Copy-paste page transitions for Next.js</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                    {Array.from({ length: 9 }, (_, i) => (
                        <div
                            key={i}
                            style={{ flex: 1, marginLeft: i * 18, background: BARS[i % BARS.length] }}
                        />
                    ))}
                </div>
            </div>
        ),
        size,
    );
}
