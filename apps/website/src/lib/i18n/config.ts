export const locales = ["en", "pt"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** Written only when the visitor picks a flag; holds nothing but the locale. */
export const LOCALE_COOKIE = "locale";

/** Value for `<html lang>`. */
export const htmlLang: Record<Locale, string> = {
    en: "en",
    pt: "pt-BR",
};

export function isLocale(value: unknown): value is Locale {
    return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** The visitor's top language from an `Accept-Language` header, or `null`. */
function preferredLanguage(acceptLanguage: string): string | null {
    const ranked = acceptLanguage
        .split(",")
        .map((part, index) => {
            const [tag, ...params] = part.trim().split(";");
            const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
            const weight = q ? Number.parseFloat(q.slice(2)) : 1;
            return { tag: tag.trim().toLowerCase(), weight: Number.isNaN(weight) ? 0 : weight, index };
        })
        .filter((entry) => entry.tag && entry.weight > 0)
        .sort((a, b) => b.weight - a.weight || a.index - b.index);

    return ranked[0]?.tag ?? null;
}

/** Saved choice first, then the browser's top language; Portuguese only for `pt*`. */
export function pickLocale(cookie: string | undefined, acceptLanguage: string | null): Locale {
    if (isLocale(cookie)) return cookie;

    const language = acceptLanguage ? preferredLanguage(acceptLanguage) : null;
    return language?.split("-")[0] === "pt" ? "pt" : defaultLocale;
}
