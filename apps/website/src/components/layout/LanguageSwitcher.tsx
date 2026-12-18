"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ComponentType } from "react";

import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/config";
import { useDictionary, useLocale } from "@/lib/i18n/LocaleProvider";
import { cx } from "@/lib/cx";
import { BrFlag, UsFlag } from "./flags";

const OPTIONS: { locale: Locale; name: string; Flag: ComponentType<{ className?: string }> }[] = [
    { locale: "en", name: "English", Flag: UsFlag },
    { locale: "pt", name: "Português", Flag: BrFlag },
];

const ONE_YEAR = 60 * 60 * 24 * 365;

function saveLocale(locale: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax`;
}

/** Two flags; the current language's flag is lit, the other dimmed. */
export function LanguageSwitcher({ className }: { className?: string }) {
    const current = useLocale();
    const { nav } = useDictionary();
    const router = useRouter();
    const [, startTransition] = useTransition();

    const choose = (locale: Locale) => {
        if (locale === current) return;
        saveLocale(locale);
        startTransition(() => router.refresh());
    };

    return (
        <div role="group" aria-label={nav.language} className={cx("flex items-center gap-1.5", className)}>
            {OPTIONS.map(({ locale, name, Flag }) => {
                const active = locale === current;
                return (
                    <button
                        key={locale}
                        type="button"
                        aria-pressed={active}
                        aria-label={name}
                        title={name}
                        onClick={() => choose(locale)}
                        className={cx(
                            "flex rounded-[4px] p-[3px] transition-[opacity,filter,background-color] duration-(--duration-fast)",
                            active
                                ? "bg-surface opacity-100 ring-1 ring-accent/50"
                                : "opacity-45 grayscale-[40%] hover:opacity-100 hover:grayscale-0 focus-visible:opacity-100 focus-visible:grayscale-0",
                        )}
                    >
                        <Flag className="h-3.5 w-[21px] rounded-[2px]" />
                    </button>
                );
            })}
        </div>
    );
}
