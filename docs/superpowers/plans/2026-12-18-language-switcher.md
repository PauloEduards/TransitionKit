# Language Switcher (EN / PT-BR) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve the whole site in English or Brazilian Portuguese, chosen by a two-flag switcher in the header, server-rendered from a cookie.

**Architecture:** A pure `pickLocale(cookie, acceptLanguage)` decides the locale; server components read it through `getLocale()` (`cookies()` + `headers()`), client components through a `LocaleProvider` context set in the root layout. All copy lives in two typed dictionaries; transition descriptions and control labels are translated on the site side, falling back to the English meta.

**Tech Stack:** Next.js 16.3 App Router (`cookies`/`headers` are async — see `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/cookies.md`), React 19, Tailwind 4, Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-18-language-switcher-design.md`

All paths below are relative to `apps/website/` unless they start with `packages/` or `docs/`. Run commands from `apps/website/`.

## Global Constraints

- Locales: `en` (default) and `pt`. `<html lang>`: `en` → `"en"`, `pt` → `"pt-BR"`.
- Cookie: name `locale`, value only `en` or `pt`, `Path=/; Max-Age=31536000; SameSite=Lax`. Written **only** when a flag is clicked; never on first visit.
- First visit: first language in `Accept-Language` by q-value; any `pt*` → `pt`, anything else → `en`.
- Do **not** translate: transition names, category names (`categoryLabel`), code samples, install commands, prop names, file paths, `SITE.name`.
- Flags are inline SVG, never emoji. Accessible names: `"English"`, `"Português"`.
- Unit tests that render components without a provider must keep seeing English (context default = `en`).
- The OG image (`src/app/opengraph-image.tsx`) stays English.

## Review Focus

1. Tampered or unknown cookie (`locale=fr`, `locale=`) → ignored, falls through to `Accept-Language` → pinned in Task 1 tests.
2. `Accept-Language` with q-values and regions (`en-US,pt;q=0.9` → `en`; `pt-PT` → `pt`; `PT-br` → `pt`; `*` or missing → `en`) → Task 1 tests.
3. Switching language on a transition page must keep the user's customized option values (client state survives `router.refresh()`) → Task 6 e2e.
4. A transition added later without a Portuguese description or control label → English fallback at runtime, completeness test fails in CI → Task 3 tests.
5. Clicking the already-active flag does nothing (no cookie write, no refresh) → Task 2 test.

---

### Task 1: Locale core and root-layout wiring

**Files:**
- Create: `src/lib/i18n/config.ts`, `src/lib/i18n/config.test.ts`
- Create: `src/lib/i18n/getLocale.ts`
- Create: `src/lib/i18n/dictionaries/en.ts`, `src/lib/i18n/dictionaries/pt.ts`, `src/lib/i18n/dictionaries/index.ts`
- Create: `src/lib/i18n/LocaleProvider.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Produces:
  - `config.ts`: `locales = ["en", "pt"] as const`; `type Locale = (typeof locales)[number]`; `defaultLocale: Locale = "en"`; `LOCALE_COOKIE = "locale"`; `htmlLang: Record<Locale, string>`; `isLocale(value: unknown): value is Locale`; `pickLocale(cookie: string | undefined, acceptLanguage: string | null): Locale`.
  - `dictionaries/en.ts`: `export const en = { ... }` (plain object, not `as const`); `export type Dictionary = typeof en`. Interpolated strings are functions, e.g. `(count: number) => string`.
  - `dictionaries/pt.ts`: `export const pt: Dictionary = { ... }`.
  - `dictionaries/index.ts`: `getDictionary(locale: Locale): Dictionary`.
  - `getLocale.ts` (starts with `import "server-only"`): `getLocale(): Promise<Locale>`; `getServerDictionary(): Promise<Dictionary>`.
  - `LocaleProvider.tsx` (`"use client"`): `LocaleProvider({ locale, children })`, `useLocale(): Locale`, `useDictionary(): Dictionary`. Context default is `"en"`.
  - Dictionary keys added here: `meta.tagline`, `meta.description`, `nav.library`, `nav.installation`, `nav.github`, `nav.mainLabel`, `nav.homeLabel` (logo aria-label, `(name) => string`), `footer.label`, `footer.library`, `footer.installation`, `footer.source`.

- [ ] **Step 1: Write the failing tests** in `src/lib/i18n/config.test.ts`

```ts
test.each([
    ["pt", "en-US", "pt"],                 // valid cookie wins
    ["en", "pt-BR", "en"],
    ["fr", "pt-BR", "pt"],                 // unknown cookie ignored
    ["", "pt-BR", "pt"],
    [undefined, "en-US,pt;q=0.9", "en"],   // first by q-value
    [undefined, "en;q=0.5,pt-BR;q=0.8", "pt"],
    [undefined, "pt-PT", "pt"],
    [undefined, "PT-br", "pt"],
    [undefined, "*", "en"],
    [undefined, null, "en"],
    [undefined, "de-DE,fr;q=0.9", "en"],
])("pickLocale(%j, %j) → %s", (cookie, header, expected) => {
    expect(pickLocale(cookie, header)).toBe(expected);
});

test("isLocale accepts only known locales", () => {
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("pt-BR")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
});

test("htmlLang maps pt to pt-BR", () => {
    expect(htmlLang.pt).toBe("pt-BR");
    expect(htmlLang.en).toBe("en");
});
```

- [ ] **Step 2: Run and see it fail** — `pnpm vitest run src/lib/i18n/config.test.ts` → FAIL (module not found).

- [ ] **Step 3: Implement `config.ts`.** `pickLocale`: valid cookie → it; else parse `Accept-Language` into tags with q (default 1), stable-sort by q descending, take the first tag; its primary subtag lowercased `=== "pt"` → `"pt"`, else `"en"`.

- [ ] **Step 4: Run** — same command → PASS.

- [ ] **Step 5: Add dictionaries, `getLocale.ts`, `LocaleProvider.tsx`.** `getLocale` = `pickLocale((await cookies()).get(LOCALE_COOKIE)?.value, (await headers()).get("accept-language"))`.

- [ ] **Step 6: Wire `src/app/layout.tsx`.** Replace `export const metadata` with `export async function generateMetadata()` using `dict.meta.tagline` / `dict.meta.description` (title template still uses `SITE.name`). Make `RootLayout` async; `<html lang={htmlLang[locale]}>`; wrap the body content in `<LocaleProvider locale={locale}>` (outside `SiteTransitions`). Translate `SiteNav` link labels and nav `aria-label`, `SiteFooter` (tagline from `dict.meta.tagline`), and the `Logo` aria-label by making them async server components that call `getServerDictionary()`.

- [ ] **Step 7: Verify** — `pnpm vitest run && pnpm exec tsc --noEmit && pnpm lint` → all pass.

- [ ] **Step 8: Commit** — `feat(i18n): locale detection, dictionaries and provider`

---

### Task 2: Language switcher in the header

**Files:**
- Create: `src/components/layout/flags.tsx`
- Create: `src/components/layout/LanguageSwitcher.tsx`, `src/components/layout/LanguageSwitcher.test.tsx`
- Modify: `src/components/layout/SiteNav.tsx`

**Interfaces:**
- Consumes: `useLocale`, `LOCALE_COOKIE`, `Locale` (Task 1).
- Produces: `UsFlag({ className })`, `BrFlag({ className })` (decorative SVG, `aria-hidden`); `LanguageSwitcher()`.

- [ ] **Step 1: Write the failing tests** in `LanguageSwitcher.test.tsx`. Mock `next/navigation` so `useRouter()` returns `{ refresh }` with `refresh = vi.fn()`. Render inside `<LocaleProvider locale="en">`. Clear `document.cookie` before each test.

```tsx
test("marks the current language as pressed", () => {
    renderWith("en");
    expect(screen.getByRole("button", { name: "English" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Português" }).getAttribute("aria-pressed")).toBe("false");
});

test("choosing Portuguese stores the cookie and refreshes", () => {
    renderWith("en");
    fireEvent.click(screen.getByRole("button", { name: "Português" }));
    expect(document.cookie).toContain("locale=pt");
    expect(refresh).toHaveBeenCalledTimes(1);
});

test("clicking the active language does nothing", () => {
    renderWith("pt");
    fireEvent.click(screen.getByRole("button", { name: "Português" }));
    expect(document.cookie).not.toContain("locale=");
    expect(refresh).not.toHaveBeenCalled();
});
```

- [ ] **Step 2: Run and see it fail** — `pnpm vitest run src/components/layout/LanguageSwitcher.test.tsx` → FAIL.

- [ ] **Step 3: Implement.** `role="group"` with `aria-label` from a new key `nav.language` ("Language" / "Idioma"). Two `<button type="button">` with `aria-pressed`, `aria-label` and `title` ("English" / "Português", the same in both dictionaries). Click on an inactive flag: write the cookie (Global Constraints attributes), then `startTransition(() => router.refresh())`. Flags about 20×14px, `rounded-[3px]`, overflow hidden. Active: `opacity-100` plus a subtle `ring-1 ring-accent/60 ring-offset-2 ring-offset-bg`. Inactive: `opacity-45 grayscale-[40%]`, which clears on hover/focus-visible. Use the `--duration-fast` transition like the nav links. US flag: 13 stripes, blue canton with a simplified star pattern; at this size, dots are fine. BR flag: green field, yellow rhombus, blue circle, white band. Draw both in plain shapes.

- [ ] **Step 4: Run** → PASS.

- [ ] **Step 5: Place it in `SiteNav`** as the first child of the links `div`, before "Library", followed by a small gap (`mr-2`) so it reads as separate from the links.

- [ ] **Step 6: Verify** — `pnpm vitest run && pnpm exec tsc --noEmit && pnpm lint` → pass.

- [ ] **Step 7: Commit** — `feat(i18n): flag language switcher in the header`

---

### Task 3: Translated transition copy

**Files:**
- Create: `src/lib/i18n/transitionCopy.ts`, `src/lib/i18n/transitionCopy.test.ts`
- Modify: `src/components/library/TransitionCard.tsx`, `RelatedTransitions.tsx`, `LibraryGrid.tsx` (search), `src/app/transitions/[slug]/page.tsx` (description + `generateMetadata`), `src/app/transitions/[slug]/TransitionStudio.tsx` (controls passed to `CustomizePanel`)

**Interfaces:**
- Consumes: `Locale` (Task 1); `CatalogEntry` from `@transmotionkit/transitions/meta/catalog`; `Control` from `.../meta/defineMeta`.
- Produces:
  - `entryDescription(entry: Pick<CatalogEntry, "slug" | "description">, locale: Locale): string`
  - `localizeControls(controls: Control[], locale: Locale): Control[]`: returns new objects with `label`, `hint` and select `options[].label` translated; `key`, `type`, ranges and `value`s untouched.
  - Internally: `ptDescriptions: Record<string, string>` keyed by slug, and `ptControlText: Record<string, string>` keyed by the exact English text (labels, option labels and the Square Fill hint). Missing entries fall back to English.

- [ ] **Step 1: Write the failing tests**

```ts
test("en returns the meta text unchanged", () => {
    const circle = findEntry("circle")!;
    expect(entryDescription(circle, "en")).toBe(circle.description);
    expect(localizeControls(circle.controls, "en")).toEqual(circle.controls);
});

test("every transition has a Portuguese description", () => {
    for (const entry of catalog) {
        const pt = entryDescription(entry, "pt");
        expect(pt, entry.slug).not.toBe(entry.description);
        expect(pt.length, entry.slug).toBeGreaterThan(0);
    }
});

test("every control label, option label and hint has a Portuguese version", () => {
    for (const entry of catalog) {
        const translated = localizeControls(entry.controls, "pt");
        entry.controls.forEach((control, i) => {
            const pt = translated[i];
            expect(pt.key).toBe(control.key);
            expect(pt.label, `${entry.slug}.${control.key}`).not.toBe(control.label);
            if (control.type === "number" && control.hint) expect((pt as typeof control).hint).not.toBe(control.hint);
            if (control.type === "select")
                (pt as typeof control).options.forEach((o, j) => expect(o.value).toBe(control.options[j].value));
        });
    }
});

test("unknown slug and unknown label fall back to English", () => {
    expect(entryDescription({ slug: "nope", description: "Hi" }, "pt")).toBe("Hi");
    const [c] = localizeControls([{ key: "x", type: "toggle", label: "Zzz" }], "pt");
    expect(c.label).toBe("Zzz");
});
```

- [ ] **Step 2: Run and see it fail** — `pnpm vitest run src/lib/i18n/transitionCopy.test.ts` → FAIL.

- [ ] **Step 3: Implement `transitionCopy.ts`** with Portuguese for all 10 descriptions and every distinct label/option/hint (list them with `grep -h "label:\|hint:" packages/transitions/transitions/*/*.meta.ts`).

- [ ] **Step 4: Run** → PASS.

- [ ] **Step 5: Wire it.** Client components use `entryDescription(entry, useLocale())`. `LibraryGrid` search matches the name or the **localized** description. On the transition page, the server component and `generateMetadata` use `await getLocale()`. `TransitionStudio` passes `localizeControls(entry.controls, locale)` to `CustomizePanel`, memoized on the locale.

- [ ] **Step 6: Verify** — `pnpm vitest run && pnpm exec tsc --noEmit && pnpm lint` → pass.

- [ ] **Step 7: Commit** — `feat(i18n): Portuguese transition descriptions and control labels`

---

### Task 4: Translate the rest of the UI

**Files (modify):** `src/components/home/Hero.tsx`, `HeroShowcase.tsx`, `LibraryPreview.tsx`, `InstallTeaser.tsx`; `src/app/not-found.tsx`; `src/app/transitions/page.tsx` (+ metadata); `src/components/library/LibraryGrid.tsx`, `LibrarySidebar.tsx`, `RelatedTransitions.tsx`, `EngineTag.tsx`; `src/app/transitions/[slug]/page.tsx` ("All transitions"); `TransitionStudio.tsx`; `src/components/studio/CodePanel.tsx`, `PlaybackToggle.tsx`, `SimulatedPage.tsx`, `controls/fields.tsx`; `src/components/ui/CopyButton.tsx`; dictionaries.

**Interfaces:**
- Consumes: `useDictionary()` in client components and `getServerDictionary()` in server ones (Task 1).
- Produces: dictionary sections `home`, `notFound`, `library`, `engine`, `studio`, `code`, `copy`, `fields`. Interpolations as functions: `library.intro(count)`, `home.count(count)`, `sidebar.noMatch(query)`, `related.moreIn(category)`, `fields.about(label)`, `fields.hex(label)`, `fields.picker(label)`.

- [ ] **Step 1: Move every user-visible English string in the listed files into `en.ts`** (text, `aria-label`, `title`, `placeholder`). Add the Portuguese in `pt.ts`. `EngineTag` keeps `ENGINE_INFO` labels (`"GSAP"`, `"WebGL"`), with descriptions read from `dict.engine`. `CopyButton`'s default `label` comes from the dictionary when the prop is omitted. `SimulatedPage` mock titles: "Home"/"About" → "Início"/"Sobre".

- [ ] **Step 2: Verify the existing tests still pass unchanged** — `pnpm vitest run` → PASS. `EngineTag.test.tsx` and `fields.test.tsx` render without a provider and must still see English. If one fails, the context default is wrong; do not edit the test.

- [ ] **Step 3: Verify types and lint** — `pnpm exec tsc --noEmit && pnpm lint` → pass (`pt: Dictionary` catches missing keys).

- [ ] **Step 4: Check for leftovers** — `grep -rnE '>[A-Z][a-z]+( [a-z]+)+[.<]|aria-label="[A-Z]|placeholder="[A-Z]' src --include=*.tsx | grep -v test` → only code samples, prop names or brand names remain.

- [ ] **Step 5: Commit** — `feat(i18n): translate site UI`

---

### Task 5: Installation page

**Files:**
- Create: `src/app/get-started/installation/copy.tsx`
- Modify: `src/app/get-started/installation/page.tsx`

**Interfaces:**
- Consumes: `getLocale()` (Task 1), `Locale`.
- Produces: `installationCopy: Record<Locale, InstallationCopy>`, where `InstallationCopy` holds `metaDescription`, `title`, `intro`, `sections: { id; title }[]` (same ids in both locales, same order), the prose of each section as `ReactNode`, table headers, and `providerOptionDescriptions: Record<string, string>` keyed by prop name. `OnThisPage` gets a `label` prop ("On this page" / "Nesta página").

- [ ] **Step 1: Move the prose into `copy.tsx`** in both languages. Code blocks (`layoutCode`, `linkCode`, the terminal command), prop names, defaults and file paths stay in `page.tsx` and stay identical. The `"library"` link in the install section stays a `TransitionLink` inside the ReactNode.

- [ ] **Step 2: `page.tsx`** becomes async: `generateMetadata` and the body pick `installationCopy[await getLocale()]`.

- [ ] **Step 3: Verify** — `pnpm exec tsc --noEmit && pnpm lint && pnpm vitest run` → pass.

- [ ] **Step 4: Commit** — `feat(i18n): Portuguese installation guide`

---

### Task 6: End-to-end checks

**Files:**
- Create: `e2e/i18n.spec.ts`

- [ ] **Step 1: Write the tests**

```ts
test("browser in pt-BR gets Portuguese without a cookie being set", async ({ browser }) => {
    const context = await browser.newContext({ locale: "pt-BR" });
    const page = await context.newPage();
    await page.goto("/transitions");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("button", { name: "Português" })).toHaveAttribute("aria-pressed", "true");
    expect((await context.cookies()).find((c) => c.name === "locale")).toBeUndefined();
    await context.close();
});

test("clicking the Brazilian flag switches and persists", async ({ page, context }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Português" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("button", { name: "Português" })).toHaveAttribute("aria-pressed", "true");
    expect((await context.cookies()).find((c) => c.name === "locale")?.value).toBe("pt");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
});

test("switching on a transition page keeps customized values", async ({ page }) => {
    await page.goto("/transitions/circle");
    const slider = page.getByRole("slider").first();
    await slider.fill("1.5");
    await page.getByRole("button", { name: "Português" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("slider").first()).toHaveValue("1.5");
});
```

- [ ] **Step 2: Run** — `pnpm e2e` → all pass, including the existing `smoke.spec.ts` (Playwright defaults to `en-US`).

- [ ] **Step 3: Commit** — `test(e2e): language switching`
