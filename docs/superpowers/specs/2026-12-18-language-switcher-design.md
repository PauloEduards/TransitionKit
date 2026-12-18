# Language switcher (EN / PT-BR) — design

## Intent
Let Brazilian devs read the site in Portuguese without losing the international audience. A two-flag switcher (US / Brazil) sits in the header, left of "Library"; the active language's flag is subtly highlighted.

## Goals
- Every UI string on the site in English and Brazilian Portuguese: nav, home, library, transition studio, installation page, footer, 404, metadata.
- Transition descriptions and control labels/hints/select-option labels translated.
- First visit follows the browser's `Accept-Language` (any `pt*` → Portuguese, else English). Clicking a flag stores the choice.
- Page is server-rendered in the right language: no English flash. `<html lang>` follows the language (`en` / `pt-BR`).

## Non-goals
- Transition **names** stay as they are (also category names, code, install commands).
- No per-language URLs, no SEO for the Portuguese version.
- No other languages now (but adding one should be just another dictionary).

## Constraints
- Cookie only written on explicit flag click; holds only `en` or `pt`; functional cookie, no consent banner needed.
- Flags drawn as inline SVG (emoji flags render as letters on Windows).
- Reading the cookie in the root layout makes routes dynamic; acceptable for this site.

## Approaches
1. **Locale-prefixed URLs (`/pt/...`)** — shareable, indexable; restructures every route. Rejected: bigger change, user doesn't need it.
2. **Cookie + server-rendered dictionary (chosen)** — same URLs, no flash, small change.
3. **localStorage + client-only** — flashes English before switching, same legal standing as a cookie. Rejected.

## Design
- `src/lib/i18n/`: `locales` (`en`, `pt`), dictionaries (`en.ts`, `pt.ts` with the same shape, typed by `en`), `getLocale()` (server: cookie → `Accept-Language` → `en`), `getDictionary(locale)`.
- Translated transition copy lives on the site side, keyed by slug, falling back to the English meta when missing.
- Server components get the dictionary via `getLocale()`; client components via a small `LocaleProvider` context set in the root layout.
- `LanguageSwitcher` (client): two buttons with `aria-pressed`, `aria-label` "English" / "Português". Active: full opacity + subtle ring. Inactive: dimmed, brightens on hover. Click sets cookie `locale` (path `/`, 1 year, `SameSite=Lax`) via a server action, then `router.refresh()`.

## Left to the builder
Dictionary key structure, exact Portuguese wording, flag SVG drawing details.
