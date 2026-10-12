import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteTransitions } from "@/components/layout/SiteTransitions";
import { SITE } from "@/lib/site";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
    metadataBase: new URL(SITE.url),
    title: {
        default: `${SITE.name} — ${SITE.tagline}`,
        template: `%s · ${SITE.name}`,
    },
    description: SITE.description,
    openGraph: {
        type: "website",
        siteName: SITE.name,
        title: `${SITE.name} — ${SITE.tagline}`,
        description: SITE.description,
    },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
            <body className="flex min-h-dvh flex-col">
                <SiteTransitions>
                    <SiteNav />
                    <div className="flex-1">{children}</div>
                    <SiteFooter />
                </SiteTransitions>
            </body>
        </html>
    );
}
