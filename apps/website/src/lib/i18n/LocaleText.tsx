import type { ReactNode } from "react";

import { cx } from "@/lib/cx";
import { htmlLang, locales, type Locale } from "./config";
import { getDictionary, type Dictionary } from "./dictionaries";

type Variant = { id: string; content: ReactNode; lang?: string };

type ReserveProps = {
    variants: Variant[];
    /** Id of the variant on show. */
    active: string;
    /** Block: full width, as tall as the tallest variant. Inline (default): as wide as the widest. */
    block?: boolean;
    /** Where a shorter variant sits inside the reserved box. */
    align?: "start" | "center";
    className?: string;
    /** Classes for each variant, e.g. a line clamp. */
    itemClassName?: string;
    /** `div` for block content (paragraphs, lists); `span` (default) inside text. */
    as?: "span" | "div";
};

/**
 * Stacks every variant in one grid cell and shows only `active`, so the box is
 * always the size of the largest variant and nothing around it moves when the
 * active one changes. Hidden variants stay out of the accessibility tree, of
 * find-in-page (visibility: hidden) and of search snippets.
 */
export function Reserve({
    variants,
    active,
    block = false,
    align = "start",
    className,
    itemClassName,
    as: Tag = "span",
}: ReserveProps) {
    return (
        <Tag
            className={cx(
                block ? "grid" : "inline-grid",
                align === "center" && "justify-items-center text-center",
                className,
            )}
        >
            {variants.map((variant) => {
                const shown = variant.id === active;
                return (
                    <Tag
                        key={variant.id}
                        lang={variant.lang}
                        aria-hidden={shown ? undefined : true}
                        data-nosnippet={shown ? undefined : ""}
                        className={cx("col-start-1 row-start-1", !shown && "invisible", itemClassName)}
                    >
                        {variant.content}
                    </Tag>
                );
            })}
        </Tag>
    );
}

type LocaleTextProps = Omit<ReserveProps, "variants" | "active"> & {
    locale: Locale;
    render: (dictionary: Dictionary, locale: Locale) => ReactNode;
};

/**
 * Copy that takes the same room in every language, so switching languages
 * changes the words but never the layout. No hooks: works in server and
 * client components (pass `locale` from `getLocale()` or `useLocale()`).
 */
export function LocaleText({ locale, render, ...rest }: LocaleTextProps) {
    return (
        <Reserve
            {...rest}
            active={locale}
            variants={locales.map((id) => ({ id, lang: htmlLang[id], content: render(getDictionary(id), id) }))}
        />
    );
}
