import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteTransitions } from "@/components/layout/SiteTransitions";
import { htmlLang } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/getLocale";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { SITE } from "@/lib/site";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

export async function generateMetadata(): Promise<Metadata> {
    const { meta } = getDictionary(await getLocale());

    return {
        metadataBase: new URL(SITE.url),
        title: {
            default: `${SITE.name} — ${meta.tagline}`,
            template: `%s · ${SITE.name}`,
        },
        description: meta.description,
        openGraph: {
            type: "website",
            siteName: SITE.name,
            title: `${SITE.name} — ${meta.tagline}`,
            description: meta.description,
        },
    };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const locale = await getLocale();

    return (
        <html lang={htmlLang[locale]} className={`${inter.variable} ${jetbrainsMono.variable}`}>
            <body className="flex min-h-dvh flex-col">
                <LocaleProvider locale={locale}>
                    <SiteTransitions>
                        <SiteNav />
                        <div className="flex-1">{children}</div>
                        <SiteFooter />
                    </SiteTransitions>
                </LocaleProvider>
            </body>
        </html>
    );
}
