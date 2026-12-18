"use client";

import { createContext, useContext, type ReactNode } from "react";

import { defaultLocale, type Locale } from "./config";
import { getDictionary, type Dictionary } from "./dictionaries";

// Defaults to English so components rendered without the provider (unit tests) still work.
const LocaleContext = createContext<Locale>(defaultLocale);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
    return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
    return useContext(LocaleContext);
}

export function useDictionary(): Dictionary {
    return getDictionary(useLocale());
}
