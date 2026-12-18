import "server-only";

import { cookies, headers } from "next/headers";

import { LOCALE_COOKIE, pickLocale, type Locale } from "./config";
import { getDictionary, type Dictionary } from "./dictionaries";

/** The request's locale: the saved choice, else the browser's language. */
export async function getLocale(): Promise<Locale> {
    const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
    return pickLocale(cookieStore.get(LOCALE_COOKIE)?.value, headerList.get("accept-language"));
}

export async function getServerDictionary(): Promise<Dictionary> {
    return getDictionary(await getLocale());
}
