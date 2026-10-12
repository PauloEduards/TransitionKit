# TransMotionKit v1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the prototype with TransMotionKit v1 — a copy-paste page-transition library (runtime + 4 transitions) distributed through a shadcn registry served by a React-Bits-style Next.js site.

**Architecture:** `packages/transitions` is the single source: a framework-light runtime (`TransitionRoot` state machine + overlay, `TransitionLink`, Next adapter) and one folder per transition (`Component.tsx` + `*.meta.ts`). A `build-registry` script validates every transition, emits shadcn registry JSON (TS + transpiled JS) into the site's `public/r/`, and generates the site's catalog. The site consumes the same runtime for real navigation and, with a preview adapter, for in-page previews.

**Tech Stack:** Next.js 16.3.2 (App Router), React 19.2, TypeScript 5.9, GSAP 3.15 + `@gsap/react`, Tailwind CSS 4, Vitest + jsdom + Testing Library, Playwright, Prettier (registry JS formatting), pnpm workspaces.

**Spec:** `docs/superpowers/specs/2026-10-12-transmotionkit-v1-design.md`

## Global Constraints

- Before writing Next.js code, read the relevant guide in `apps/website/node_modules/next/dist/docs/` (Next 16 differs from older versions; `params` is a `Promise`).
- Distributed code (`packages/transitions/runtime/**` except `adapters/preview.ts`, and every `transitions/*/<Component>.tsx`) uses **inline styles only** — no Tailwind classes, no CSS imports — and **relative imports only**.
- Distributed code imports `next/*` **only** in `runtime/adapters/next.ts`.
- Next adapter must not call `useSearchParams` (it forces client rendering of prerendered routes); read `window.location.search` at call time.
- Dependencies of distributed code: `gsap` and `@gsap/react` only.
- Every transition with default options: ≤ **60** animated elements, `cover.duration() + reveal.duration()` ≤ **2.5 s**, no forbidden props (`width`, `height`, `top`, `left`, `margin`, `padding`, `filter`, `backdropFilter`, `boxShadow`, `strokeWidth` > 100).
- After a transition finishes: no overlay node in the DOM and no live timeline from it.
- Overlay z-index `2147483000`; `readyTimeout` default `3000` ms; reduced-motion fade `150` ms.
- Registry namespace `@transmotionkit`; item names `<PascalName>-TS` / `<PascalName>-JS`; runtime items `runtime-TS` / `runtime-JS`.
- Folder names kebab-case, components PascalCase, no spaces.
- Site copy in English; `<html lang="en">`; scrollbar stays hidden.
- Design tokens (spec §9) are the only colors used by site components — no raw hex in `apps/website/src/components/**`.
- Commit at the end of every task (attribution trailer per repo instructions).

## Review Focus

1. **Double click / clicking a second link while a transition runs** — must be ignored, not start a second transition. Test in Task 3.
2. **Hash-only or same-route links** (`#catalog`, `/transitions#x`, current path) — must navigate natively without the overlay. Test in Task 2.
3. **Invalid numeric control input** (empty field → `NaN`, value beyond `max`) — the preview must never receive `NaN` or out-of-range values. Test in Task 5.
4. **Partial hex while typing a color** (`#2`, `#22D`) — must not be pushed to the animation; last valid color stays. Test in Task 5.
5. **Static prerendering preserved** — adding `TransitionProvider` to the root layout must keep every page static (`○`/`●` in `next build` output). Verified in Task 16.

---

### Task 1: Scaffold `packages/transitions` with types, `defineTransition` and budget helpers

**Files:**
- Create: `packages/transitions/package.json`, `packages/transitions/tsconfig.json`, `packages/transitions/vitest.config.ts`, `packages/transitions/test/setup.ts`
- Create: `packages/transitions/runtime/types.ts`, `packages/transitions/runtime/defineTransition.ts`
- Create: `packages/transitions/test/budget.ts`
- Test: `packages/transitions/test/budget.test.ts`

**Interfaces:**
- Produces (`runtime/types.ts`): `TransitionTimelines`, `TransitionContext`, `TransitionDefinition<TOptions>`, `RouterAdapter` — exactly as in spec §3 and §4. `TransitionDefinition.View` props: `{ options: Required<TOptions>; width: number; height: number }`.
- Produces: `defineTransition<TOptions extends object>(def: TransitionDefinition<TOptions>): TransitionDefinition<TOptions>` (identity, for inference).
- Produces (`test/budget.ts`, test-only): `collectTargets(t: TransitionTimelines): Set<Element>`, `totalDuration(t: TransitionTimelines): number`, `findForbiddenProps(t: TransitionTimelines): string[]`, constants `MAX_ELEMENTS = 60`, `MAX_DURATION = 2.5`.

- [ ] **Step 1: Create package files.** `package.json`: name `@transmotionkit/transitions`, `private: true`, `type: module`, `exports: { "./*": "./*" }`, deps `gsap@^3.15.0`, `@gsap/react@^2`, peer `react`/`react-dom` `^19`, devDeps `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `typescript@^5.9.3`, `prettier`, `@types/react`, `@types/react-dom`, `next@16.3.2`. Scripts: `test: vitest run`, `typecheck: tsc --noEmit`. Vitest env `jsdom`, setup file registers `useGSAP` plugin and stubs `matchMedia`. Run `pnpm install` at the repo root.

- [ ] **Step 2: Write failing tests**

```ts
// test/budget.test.ts
test("collectTargets returns unique tween targets across both timelines", () => {
  const a = document.createElement("div"), b = document.createElement("div");
  const t = { cover: gsap.timeline({ paused: true }).to([a, b], { x: 10 }), reveal: gsap.timeline({ paused: true }).to(a, { x: 0 }) };
  expect(collectTargets(t).size).toBe(2);
});
test("totalDuration sums cover and reveal", () => { /* cover 1s + reveal 0.5s */ expect(totalDuration(t)).toBeCloseTo(1.5); });
test("findForbiddenProps flags layout props and strokeWidth over 100", () => {
  /* tweens with { width: 10 } and { strokeWidth: 500 } and { x: 1 } */
  expect(findForbiddenProps(t).sort()).toEqual(["strokeWidth", "width"]);
});
```

- [ ] **Step 3: Run** `pnpm --filter @transmotionkit/transitions test` → FAIL (module not found).
- [ ] **Step 4: Implement** `types.ts`, `defineTransition.ts`, `test/budget.ts` (walk `tl.getChildren(true, true, false)`, read `tween.targets()` and `tween.vars`).
- [ ] **Step 5: Run** tests → PASS; `pnpm --filter @transmotionkit/transitions typecheck` → no errors.
- [ ] **Step 6: Commit** `feat(transitions): scaffold package with contract types and budget helpers`

---

### Task 2: Click filtering — `shouldHandleClick`

**Files:**
- Create: `packages/transitions/runtime/shouldHandleClick.ts`
- Test: `packages/transitions/test/shouldHandleClick.test.ts`

**Interfaces:**
- Produces: `shouldHandleClick(event: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean }, anchor: { href: string; target: string }, currentHref: string): boolean` — `href` is the anchor's resolved absolute URL; `currentHref` is `location.href`.

- [ ] **Step 1: Write failing tests** — table-driven, one case each, expected `false` unless stated:

```ts
const base = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
const here = "https://site.dev/transitions";
it.each([
  ["plain internal link", base, { href: "https://site.dev/about", target: "" }, true],
  ["target _self", base, { href: "https://site.dev/about", target: "_self" }, true],
  ["query change", base, { href: "https://site.dev/transitions?c=lines", target: "" }, true],
  ["ctrl", { ...base, ctrlKey: true }, { href: "https://site.dev/about", target: "" }, false],
  ["meta", { ...base, metaKey: true }, ...],
  ["shift", ...], ["alt", ...],
  ["middle button", { ...base, button: 1 }, ...],
  ["defaultPrevented", { ...base, defaultPrevented: true }, ...],
  ["_blank", base, { href: "https://site.dev/about", target: "_blank" }, false],
  ["external origin", base, { href: "https://other.dev/", target: "" }, false],
  ["mailto", base, { href: "mailto:a@b.c", target: "" }, false],
  ["same route", base, { href: here, target: "" }, false],
  ["hash only on same route", base, { href: here + "#catalog", target: "" }, false],
])("%s", (_, e, a, expected) => expect(shouldHandleClick(e, a, here)).toBe(expected));
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** using `new URL()`; same route = same origin + pathname + search (hash ignored).
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(runtime): add click filtering for transition links`

---

### Task 3: `TransitionRoot` — state machine, overlay, context

**Files:**
- Create: `packages/transitions/runtime/TransitionRoot.tsx`, `packages/transitions/runtime/TransitionOverlay.tsx`, `packages/transitions/runtime/context.ts`
- Create: `packages/transitions/test/fixtures.tsx` (test-only fixture transition + fake adapter)
- Test: `packages/transitions/test/TransitionRoot.test.tsx`

**Interfaces:**
- Consumes: Task 1 types.
- Produces (`context.ts`): `useTransitionKit(): { state: TransitionState; navigate(href: string, transition?: TransitionDefinition<any>, options?: object, origin?: { x: number; y: number }): void; adapter: RouterAdapter }`; `TransitionState = "idle" | "covering" | "navigating" | "revealing"`. Throws outside a root with message `"useTransitionKit must be used inside <TransitionProvider> or <TransitionRoot>."`.
- Produces (`TransitionRoot.tsx`): `<TransitionRoot adapter transition options? animateOnBack? reducedMotion? readyTimeout? contained? onStateChange?>` — `contained` renders the overlay `position: absolute` sized to the parent (measured once with `getBoundingClientRect` at start), disables history listening, focus moving and `aria-live`. Non-contained: `position: fixed; inset: 0; z-index: 2147483000`.
- Produces (`TransitionOverlay.tsx`): mounts only when `state !== "idle"`; root element carries `data-tmk-overlay` and `aria-hidden="true"`; renders `def.View`, runs `def.build` inside `useGSAP({ scope: root })`, sets `will-change: transform` on `collect`ed targets, plays `cover` then signals the root; callbacks wrapped in `contextSafe`.
- Fixture (`test/fixtures.tsx`): `instantTransition` (View = one `div[data-testid=panel]`, cover/reveal 0.01 s each, label `covered`), `createFakeAdapter(): RouterAdapter & { navigated: string[]; ready(): void }` where `waitForReady` resolves only when `ready()` is called.

- [ ] **Step 1: Write failing tests** (render `<TransitionRoot adapter={fake} transition={instantTransition}>` with a child calling `navigate`):

```ts
test("runs covering → navigating → revealing → idle and calls adapter.navigate once", async () => {
  // trigger navigate("/about"); await state "navigating"; expect(fake.navigated).toEqual(["/about"]);
  // fake.ready(); await state "idle"; expect(states).toEqual(["covering","navigating","revealing","idle"]);
});
test("removes the overlay from the DOM after idle", async () => { /* ... */ expect(screen.queryByTestId("panel")).toBeNull(); });
test("ignores navigate while not idle (double click)", async () => { /* navigate twice */ expect(fake.navigated).toEqual(["/about"]); });
test("reveals after readyTimeout when the route never becomes ready", async () => {
  // readyTimeout={50}; never call ready(); await state "idle" within 500ms
});
test("reducedMotion 'none' navigates without mounting the overlay", async () => { /* matchMedia reduce=true */ });
test("reducedMotion 'fade' mounts a solid panel instead of the transition View", async () => { /* panel testid absent, overlay present */ });
test("popstate while covering cancels: overlay removed, state idle", async () => { /* dispatch popstate */ });
test("unmounting mid-transition leaves no overlay and logs no errors", async () => { /* spy console.error */ });
test("non-contained: after reveal, focus is on <main> and aria-live announces document.title", async () => {});
test("animateOnBack: popstate mounts overlay already covered and only plays reveal", async () => {});
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** State lives in a `useReducer`; the in-flight request (`href`, definition, merged options `{...def.defaults, ...options}`, origin) in a ref so `navigate` never reads stale state. Reduced motion via `gsap.matchMedia()` condition `(prefers-reduced-motion: reduce)`. `window.scrollTo(0, 0)` runs right after `adapter.navigate` (non-contained only). Timelines are awaited via their `then()`.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(runtime): add TransitionRoot state machine and overlay`

---

### Task 4: `TransitionLink`, Next adapter, `TransitionProvider`

**Files:**
- Create: `packages/transitions/runtime/TransitionLink.tsx`, `packages/transitions/runtime/adapters/next.ts`, `packages/transitions/runtime/TransitionProvider.tsx`
- Test: `packages/transitions/test/TransitionLink.test.tsx`, `packages/transitions/test/nextAdapter.test.tsx`

**Interfaces:**
- Consumes: `shouldHandleClick` (Task 2), `TransitionRoot`, `useTransitionKit` (Task 3).
- Produces: `<TransitionLink href transition? options? className? style? onClick? children>` — renders `next/link`'s `Link` with `prefetch`; in `onClick`: user handler first, then `shouldHandleClick(event, event.currentTarget, location.href)`; when true → `preventDefault()` + `navigate(href, transition, options, { x: clientX, y: clientY })`. Type: `transition` + `options` are linked generically (`options?: Partial<TOptions>`).
- Produces: `useNextAdapter(): RouterAdapter` — `navigate = router.push`; `currentHref = () => location.href`; `waitForReady(href)` resolves when `usePathname()` equals the target pathname, then after two `requestAnimationFrame`s.
- Produces: `<TransitionProvider transition options? animateOnBack? reducedMotion? readyTimeout?>` = `<TransitionRoot adapter={useNextAdapter()} …>`; `"use client"`.

- [ ] **Step 1: Write failing tests** (mock `next/navigation` and `next/link` with `vi.mock`):

```ts
test("plain click prevents default and starts a transition", async () => {});
test("ctrl+click does not prevent default and does not navigate", async () => {});
test("user onClick runs first and its preventDefault cancels the transition", async () => {});
test("per-link transition overrides the provider default", async () => { /* View testid of the per-link fixture appears */ });
test("next adapter waitForReady resolves only after pathname changes and two frames", async () => {
  // render hook with mocked usePathname "/a"; call waitForReady("/b"); rerender with "/b"; flush 2 rAF → resolved
});
test("next adapter does not import useSearchParams", () => {
  expect(readFileSync("runtime/adapters/next.ts", "utf8")).not.toContain("useSearchParams");
});
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the three files.
- [ ] **Step 4: Run** all package tests → PASS; typecheck clean.
- [ ] **Step 5: Commit** `feat(runtime): add TransitionLink, Next adapter and TransitionProvider`

---

### Task 5: Metadata format, option paths and the auto contract suite

**Files:**
- Create: `packages/transitions/meta/defineMeta.ts`, `packages/transitions/meta/optionPath.ts`, `packages/transitions/meta/sanitize.ts`
- Create: `packages/transitions/runtime/adapters/preview.ts`
- Create: `packages/transitions/test/contract.test.tsx` (iterates every folder in `transitions/`)
- Test: `packages/transitions/test/meta.test.ts`

**Interfaces:**
- Produces (`defineMeta.ts`): `TransitionMeta = { slug: string; name: string; category: string; description: string; controls: Control[] }`; `Control = ColorControl | NumberControl | SelectControl | ToggleControl` with fields per spec §7 (`key`, `type`, `label`; number: `min`, `max`, `step`; select: `options: { label: string; value: string }[]`); `defineMeta(meta: TransitionMeta): TransitionMeta`.
- Produces (`optionPath.ts`): `getOptionValue(options: object, key: string): unknown`, `setOptionValue<T extends object>(options: T, key: string, value: unknown): T` — dot paths with numeric array indices (`"colors.0"`), immutable.
- Produces (`sanitize.ts`): `sanitizeNumber(raw: string | number, c: NumberControl, fallback: number): number` (NaN/empty → fallback, clamp to `[min,max]`, snap to `step`); `isCompleteHex(value: string): boolean` (`#RGB` or `#RRGGBB`).
- Produces (`adapters/preview.ts`, site-only): `createPreviewAdapter(onSwap: () => void): RouterAdapter` — `navigate` calls `onSwap`, `waitForReady` resolves next frame, `currentHref` returns a fixed `"preview://page"`.
- Produces (`contract.test.tsx`): for each `transitions/<slug>/`, imports the default-exported definition from the PascalCase component file and the meta; renders `View` with defaults at 1280×720 into a container; calls `build` and asserts the budget.

- [ ] **Step 1: Write failing tests**

```ts
// meta.test.ts
test("getOptionValue reads array index paths", () => expect(getOptionValue({ colors: ["#a", "#b"] }, "colors.1")).toBe("#b"));
test("setOptionValue is immutable", () => { const o = { colors: ["#a"] }; const n = setOptionValue(o, "colors.0", "#c"); expect(o.colors[0]).toBe("#a"); expect(n.colors[0]).toBe("#c"); });
test("sanitizeNumber: empty → fallback", () => expect(sanitizeNumber("", num(4, 40, 1), 16)).toBe(16));
test("sanitizeNumber: NaN → fallback", () => expect(sanitizeNumber(Number.NaN, num(4, 40, 1), 16)).toBe(16));
test("sanitizeNumber clamps and snaps", () => { expect(sanitizeNumber(999, num(4, 40, 1), 16)).toBe(40); expect(sanitizeNumber(0.93, num(0.4, 2, 0.05), 1)).toBeCloseTo(0.95); });
test.each(["#2", "#22D", "#22D3E", "22D3EE", ""])("isCompleteHex rejects %s unless complete", (v) => expect(isCompleteHex(v)).toBe(v === "#22D"));
test("isCompleteHex accepts #22D3EE", () => expect(isCompleteHex("#22D3EE")).toBe(true));
```

```ts
// contract.test.tsx — generated per folder (describe.each over readdirSync("transitions"))
test("build returns paused timelines with a 'covered' label on cover", ...);
test(`≤ ${MAX_ELEMENTS} animated elements with defaults`, ...);
test(`total duration ≤ ${MAX_DURATION}s with defaults`, ...);
test("uses no forbidden properties", () => expect(findForbiddenProps(t)).toEqual([]));
test("meta slug equals folder name and every control key exists in defaults", ...);
test("after context revert no inline transform/opacity remains on targets", ...);
```

- [ ] **Step 2: Run** `meta.test.ts` → FAIL. (Contract suite passes vacuously with zero folders — assert `describe.each` length ≥ 1 is added in Task 6.)
- [ ] **Step 3: Implement** the meta files and preview adapter.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(transitions): add meta format, option paths, sanitizers and contract suite`

---

### Task 6: Draw transition

**Files:**
- Create: `packages/transitions/transitions/draw/Draw.tsx`, `packages/transitions/transitions/draw/draw.meta.ts`
- Modify: `packages/transitions/test/contract.test.tsx` (assert at least 1 transition folder)
- Test: `packages/transitions/test/transitions/draw.test.tsx`

**Interfaces:**
- Consumes: `defineTransition`, `defineMeta`.
- Produces: `export default draw` (definition) with `DrawOptions = { color: string; duration: number }`, defaults `{ color: "#22D3EE", duration: 1.2 }`; meta `{ slug: "draw", name: "Draw", category: "draw" }`, controls `color` (color), `duration` (number 0.4–2, step 0.05).

- [ ] **Step 1: Write failing test**

```ts
test("svg viewBox matches the real viewport (no stretching)", () => {
  // render View width=390 height=844 → svg viewBox "0 0 390 844" and no preserveAspectRatio="none"
});
test("stroke path uses the configured color", () => {});
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** Reuse the prototype path (`packages/transition/src/animations/draw/svg.tsx`, `d` attribute, authored in a 1921×1035 box) inside a `<g>` scaled with `transform` to `width/1921, height/1035`, `vector-effect: non-scaling-stroke`, stroke width ≤ 100 relative to the shorter side. Cover: `strokeDashoffset → 0` then `scale` of the group to fully cover (label `covered`). Reveal: `strokeDashoffset → -length` with shrinking `scale`. Durations derive from `options.duration`.
- [ ] **Step 4: Run** package tests (unit + contract) → PASS.
- [ ] **Step 5: Commit** `feat(transitions): add Draw`

---

### Task 7: Diagonal Wipe transition

**Files:**
- Create: `packages/transitions/transitions/diagonal-wipe/DiagonalWipe.tsx`, `packages/transitions/transitions/diagonal-wipe/diagonal-wipe.meta.ts`
- Test: `packages/transitions/test/transitions/diagonal-wipe.test.tsx`

**Interfaces:**
- Produces: `export default diagonalWipe`, `DiagonalWipeOptions = { colors: [string, string, string]; angle: number; duration: number }`, defaults `{ colors: ["#22D3EE", "#252A33", "#0E7490"], angle: 45, duration: 0.9 }`; meta `{ slug: "diagonal-wipe", name: "Diagonal Wipe", category: "wipe" }`, controls `colors.0..2` (color, labels "Color 1..3"), `angle` (number 0–180, step 1), `duration` (number 0.4–2, step 0.05).

- [ ] **Step 1: Write failing test**

```ts
test("renders exactly 3 bands rotated by the angle option", () => { /* angle 30 → each band style transform contains rotate(30deg) */ });
test("bands are wide enough to cover the viewport diagonal", () => { /* band width ≥ Math.hypot(w, h) */ });
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** Container `div` rotated by `angle`, sized to the diagonal; 3 band `div`s animate `xPercent` −100 → 0 sequenced with position `"<0.1"`, label `covered`. Reveal animates the container's `clipPath` (`inset(0 0 0 0)` → `inset(0 0 0 100%)`).
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(transitions): add Diagonal Wipe`

---

### Task 8: Multi Line transition

**Files:**
- Create: `packages/transitions/transitions/multi-line/MultiLine.tsx`, `packages/transitions/transitions/multi-line/multi-line.meta.ts`
- Test: `packages/transitions/test/transitions/multi-line.test.tsx`

**Interfaces:**
- Produces: `export default multiLine`, `MultiLineOptions = { colors: [string, string, string]; quantity: number; axis: "x" | "y"; direction: "forward" | "backward"; staggerFrom: StaggerFrom; exitFrom: StaggerFrom; returnTrip: boolean; duration: number }`, `StaggerFrom = "start" | "end" | "center" | "edges" | "random"`; defaults `{ colors: ["#22D3EE", "#8B5CF6", "#0E7490"], quantity: 16, axis: "x", direction: "forward", staggerFrom: "start", exitFrom: "start", returnTrip: false, duration: 0.9 }`; meta `{ slug: "multi-line", name: "Multi Line", category: "lines" }`, controls per spec §7 example plus `direction`, `staggerFrom`, `exitFrom` (selects).

- [ ] **Step 1: Write failing test**

```ts
test("renders `quantity` bars cycling the 3 colors", () => { /* quantity 5 → 5 bars, bar[3] color === colors[0] */ });
test("axis x animates xPercent, axis y animates yPercent", () => { /* inspect tween vars of cover */ });
test("returnTrip exits back toward the start side", () => { /* reveal end xPercent sign equals cover start sign */ });
test("quantity 40 stays within the element budget", () => { /* collectTargets size ≤ 60 */ });
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** with flex-stacked bars (`flex-direction` by axis), `stagger: { each: duration / quantity / 2, from }`.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(transitions): add Multi Line (merges horizontal and vertical)`

---

### Task 9: Square Fill transition

**Files:**
- Create: `packages/transitions/transitions/square-fill/SquareFill.tsx`, `packages/transitions/transitions/square-fill/square-fill.meta.ts`
- Test: `packages/transitions/test/transitions/square-fill.test.tsx`

**Interfaces:**
- Produces: `export default squareFill`, `SquareFillOptions = { color: string; squareSize: number; from: "start" | "end" | "center" | "edges" | "random"; exitMode: "same" | "reverse"; duration: number }`, defaults `{ color: "#22D3EE", squareSize: 160, from: "start", exitMode: "reverse", duration: 1 }`; exported helper `gridFor(width: number, height: number, squareSize: number): { size: number; rows: number; cols: number }` with `size = max(squareSize, sqrt(width*height/60))`. Meta `{ slug: "square-fill", name: "Square Fill", category: "grid" }`, controls `color`, `squareSize` (number 40–320, step 10), `from`, `exitMode` (selects), `duration` (number 0.4–2, step 0.05).

- [ ] **Step 1: Write failing test**

```ts
test("gridFor never yields more than 60 cells", () => {
  for (const [w, h] of [[390, 844], [1280, 720], [2560, 1440]]) for (const s of [40, 160]) {
    const g = gridFor(w, h, s); expect(g.rows * g.cols).toBeLessThanOrEqual(60); expect(g.cols * g.size).toBeGreaterThanOrEqual(w); expect(g.rows * g.size).toBeGreaterThanOrEqual(h);
  }
});
test("cover uses grid stagger", () => { /* cover tween vars.stagger.grid equals [rows, cols] */ });
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** `gridFor` must keep `rows*cols ≤ 60` after `ceil` — grow `size` until it holds. CSS grid of cells; cover `autoAlpha 0→1` + `scale 0.6→1` with `stagger: { grid: [rows, cols], from, amount: duration * 0.6 }`; reveal reverses order when `exitMode === "reverse"` (`from` mirrored: start↔end, others same).
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(transitions): add Square Fill`

---

### Task 10: `build-registry` script

**Files:**
- Create: `packages/transitions/scripts/build-registry.ts`, `packages/transitions/scripts/registry/validate.ts`, `packages/transitions/scripts/registry/emit.ts`, `packages/transitions/scripts/registry/toJs.ts`
- Test: `packages/transitions/test/registry.test.ts`, fixtures under `packages/transitions/test/registry-fixtures/`

**Interfaces:**
- Consumes: `TransitionMeta`, definitions (Tasks 5–9).
- Produces: `validateTransition(folder: string, def: TransitionDefinition<any>, meta: TransitionMeta): string[]` (error messages; empty = valid) covering spec §7.1.
- Produces: `toJs(tsSource: string, fileName: string): Promise<string>` — `ts.transpileModule` (`jsx: preserve`, `target: ES2020`, `module: ESNext`), rewrite relative import extensions `.tsx`→`.jsx`/`.ts`→`.js` only if present, then `prettier.format`.
- Produces: `emitRegistry(opts: { outDir: string; catalogFile: string; baseUrl: string }): Promise<void>` writing `public/r/runtime-TS.json`, `runtime-JS.json`, `<Pascal>-TS.json`, `<Pascal>-JS.json`, `registry.json`, and `src/generated/catalog.ts`.
- Item JSON shape: `{ "$schema": "https://ui.shadcn.com/schema/registry-item.json", name, type: "registry:file", title, description, dependencies: ["gsap", "@gsap/react"], registryDependencies: ["<baseUrl>/r/runtime-<LANG>.json"] (transition items only), files: [{ path, type: "registry:file", target: "components/transmotionkit/…", content }] }`. Runtime item files: `runtime/{TransitionProvider,TransitionRoot,TransitionOverlay,TransitionLink,context,shouldHandleClick,defineTransition,types}.tsx|ts`, `runtime/adapters/next.ts` (never `preview.ts`).
- Generated `catalog.ts` exports `catalog: CatalogEntry[]` with `{ slug, name, category, description, controls, defaults, pascalName, load: () => import("@transmotionkit/transitions/transitions/<slug>/<Pascal>") }`, sorted by category then name, and `categories: string[]`.
- CLI: `tsx scripts/build-registry.ts --out ../../apps/website/public/r --catalog ../../apps/website/src/generated/catalog.ts --base-url ${REGISTRY_BASE_URL:-http://localhost:3000}`; script name `build:registry` in the package.

- [ ] **Step 1: Write failing tests**

```ts
test("rejects slug that differs from folder", () => expect(validateTransition("draw", def, { ...meta, slug: "drw" })).toContainEqual(expect.stringContaining("slug")));
test("rejects control key missing from defaults", ...);
test("rejects numeric default outside [min,max] (prototype Square Fill bug: 200 > 160)", ...);
test("rejects numeric default not aligned to step", ...);
test("rejects select default not among options", ...);
test("accepts every real transition", () => { /* all 4 folders → [] */ });
test("toJs strips types and keeps JSX", async () => { const js = await toJs("const a: number = 1; export const C = () => <div/>;", "C.tsx"); expect(js).not.toContain(": number"); expect(js).toContain("<div />"); });
test("emitRegistry writes TS and JS items with runtime dependency and no preview adapter", async () => {
  // into tmp dir; parse Draw-TS.json: name "Draw-TS", registryDependencies[0] endsWith "/r/runtime-TS.json"; runtime-TS.json files paths never include "preview"
});
test("emitted JS files transpile without errors", async () => { /* ts.transpileModule each JS content with allowJs → no diagnostics */ });
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** Add devDeps `tsx`. Script exits non-zero printing every validation error.
- [ ] **Step 4: Run** tests → PASS; run `pnpm --filter @transmotionkit/transitions build:registry` → files created in `apps/website/public/r/` and `apps/website/src/generated/catalog.ts`.
- [ ] **Step 5: Commit** `feat(transitions): add registry builder with validation and JS output`

---

### Task 11: Website foundation — tokens, fonts, layout, cleanup

**Files:**
- Modify: `apps/website/package.json`, `apps/website/next.config.ts`, `apps/website/src/app/globals.css`, `apps/website/src/app/layout.tsx`, `apps/website/.gitignore`, `.gitignore`, `pnpm-workspace.yaml` (if needed)
- Create: `apps/website/src/components/layout/SiteNav.tsx`, `apps/website/src/components/layout/SiteFooter.tsx`, `apps/website/src/components/ui/Button.tsx`, `apps/website/src/lib/site.ts`
- Delete: `packages/transition/` (whole), `apps/website/src/app/lixo/`, `apps/website/src/components/transitions/*` (old), `apps/website/src/components/background/AmbientLinesBackground.tsx` (DotGrid moves in Task 15), `apps/website/src/data/transitionCatalog.ts`, old `apps/website/src/app/transitions/**`, `apps/website/src/app/page.tsx` contents
- Test: build + lint (no unit tests for static layout)

**Interfaces:**
- Consumes: `TransitionProvider`, `TransitionLink` (Task 4), `draw` (Task 6), generated catalog (Task 10).
- Produces: `site.ts` exports `SITE = { name: "TransMotionKit", url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000", github: "https://github.com/<owner>/transmotionkit", registryNamespace: "@transmotionkit" }` (owner filled by the user before launch; keep placeholder visible in `site.ts` only).
- Produces: `<Button variant="primary" | "secondary" size="sm" | "md" href? …>` — primary = accent pill, secondary = bordered pill; all states incl. `focus-visible` ring in `--color-accent`.
- Produces: tokens from spec §9 as Tailwind theme names (`bg-bg`, `bg-surface`, `bg-surface-2`, `border-border`, `text-text`, `text-text-muted`, `text-text-subtle`, `bg-accent`, `text-accent-ink`, `rounded-pill`, `rounded-card`, `rounded-control`, `font-sans`, `font-mono`).

- [ ] **Step 1:** Dependencies: add `@transmotionkit/transitions: workspace:*`, `@gsap/react`; remove `@transition-system/core`, `framer-motion`, `@lottiefiles/dotlottie-react`, `jsrepo`. Scripts: `predev` and `prebuild` run `pnpm --filter @transmotionkit/transitions build:registry`. `next.config.ts`: `transpilePackages: ["@transmotionkit/transitions"]`. Ignore `apps/website/public/r/` and `apps/website/src/generated/` in git.
- [ ] **Step 2:** Delete the files listed above.
- [ ] **Step 3:** `globals.css`: tokens via `@theme`, body `bg-bg text-text font-sans`, keep hidden scrollbar rules. `layout.tsx`: Inter + JetBrains Mono via `next/font/google` (read `13-fonts.md`), `<html lang="en">`, root `metadata` (title template `%s · TransMotionKit`, description, OpenGraph, `metadataBase` from `SITE.url`), body wraps `<TransitionProvider transition={draw}>` around `<SiteNav/>{children}<SiteFooter/>`. Nav: logo "TransMotionKit" + accent dot, links Library (`/transitions`), Installation (`/get-started/installation`), GitHub (external, plain `<a>`), all internal links via `TransitionLink`. Temporary `page.tsx` placeholder hero so the build passes.
- [ ] **Step 4: Verify** `pnpm --filter website build` succeeds and `pnpm --filter website lint` passes; `grep -rE "#[0-9a-fA-F]{3,6}" apps/website/src/components` returns nothing.
- [ ] **Step 5: Commit** `feat(website): design tokens, layout with TransMotionKit runtime, remove prototype`

---

### Task 12: Studio building blocks — preview stage, Customize panel, code panel

**Files:**
- Create: `apps/website/src/components/studio/PreviewStage.tsx`, `apps/website/src/components/studio/usePreviewLoop.ts`, `apps/website/src/components/studio/CustomizePanel.tsx`, `apps/website/src/components/studio/controls/{ColorField,NumberField,SelectField,ToggleField}.tsx`, `apps/website/src/components/studio/CodePanel.tsx`, `apps/website/src/components/studio/usageSnippet.ts`, `apps/website/src/components/ui/{Tabs,CopyButton}.tsx`
- Test: `apps/website/src/components/studio/usageSnippet.test.ts` (add `vitest` to website devDeps, `test` script)

**Interfaces:**
- Consumes: `TransitionRoot`, `useTransitionKit`, `createPreviewAdapter`, `getOptionValue`, `setOptionValue`, `sanitizeNumber`, `isCompleteHex`, `CatalogEntry`.
- Produces: `<PreviewStage entry: CatalogEntry options: object autoplay: boolean replayKey?: number />` — 16:9 box with "Page 1"/"Page 2" simulated pages (token colors, swap via the preview adapter), a contained `TransitionRoot`; loads the definition with `entry.load()`.
- Produces: `usePreviewLoop(play: () => void, opts: { active: boolean; pauseMs: 900 }): void` — loops only while `active`; stops cleanly on deactivate/unmount.
- Produces: `<CustomizePanel controls values onChange />` — numeric fields keep raw text locally and call `onChange` with `sanitizeNumber(...)`; color field calls `onChange` only when `isCompleteHex`, keeping the last valid value otherwise; range inputs use the control's `step`.
- Produces: `buildUsageSnippet(entry: Pick<CatalogEntry, "pascalName" | "slug" | "defaults">, options: object): string` — import line `import <camelName> from "@/components/transmotionkit/transitions/<Pascal>";` plus `<TransitionLink href="/about" transition={<camelName>} options={{…}}>About</TransitionLink>`, listing **only** options that differ from defaults (deep-equal), keys in control order.
- Produces: `<CodePanel entry options sources: { ts: string; js: string } />` — CLI command `npx shadcn@latest add ${SITE.url}/r/<Pascal>-<LANG>.json` with TS/JS toggle, usage snippet, full source (from `sources`), dependency list `gsap`, `@gsap/react`, link to Installation; each block has `CopyButton`.

- [ ] **Step 1: Write failing tests**

```ts
test("snippet omits options equal to defaults", () => expect(buildUsageSnippet(entry, entry.defaults)).not.toContain("options="));
test("snippet lists only changed options", () => {
  const s = buildUsageSnippet(entry, { ...entry.defaults, quantity: 12 });
  expect(s).toContain("quantity: 12"); expect(s).not.toContain("axis");
});
test("snippet serializes changed array colors", () => { /* colors[0] changed → colors: ["#FF0000", …] */ });
```

- [ ] **Step 2: Run** `pnpm --filter website test` → FAIL.
- [ ] **Step 3: Implement** the components (React-Bits-like: Customize panel below the preview, controls in a responsive grid, Tabs "Preview" / "Code").
- [ ] **Step 4: Run** tests → PASS; `pnpm --filter website lint` passes.
- [ ] **Step 5: Commit** `feat(website): studio preview stage, customize and code panels`

---

### Task 13: Transition page `/transitions/[slug]`

**Files:**
- Create: `apps/website/src/app/transitions/[slug]/page.tsx`, `apps/website/src/app/transitions/[slug]/TransitionStudio.tsx` (client), `apps/website/src/components/library/LibrarySidebar.tsx`, `apps/website/src/components/library/RelatedTransitions.tsx`, `apps/website/src/lib/sources.ts`
- Test: covered by Playwright (Task 16)

**Interfaces:**
- Consumes: catalog (Task 10), studio components (Task 12).
- Produces: `generateStaticParams()` → every `catalog` slug; `dynamicParams = false`; `generateMetadata({ params })` → title = transition name, description = transition description, OpenGraph.
- Produces: `readTransitionSources(slug: string): Promise<{ ts: string; js: string }>` (server-only) — reads the emitted `public/r/<Pascal>-TS.json` / `-JS.json` and returns the component file `content`.
- Page layout: desktop left `LibrarySidebar` (all transitions grouped by `categories`, active item highlighted with accent, search field), main column: category label, `h1` name, description, `Tabs` Preview (PreviewStage + Replay button + CustomizePanel) / Code (CodePanel); below, `RelatedTransitions` (same category, max 3, cards linking via `TransitionLink`).

- [ ] **Step 1: Implement** per the interfaces (read `generate-static-params.md` and `generate-metadata.md` first).
- [ ] **Step 2: Verify** `pnpm --filter website build` lists `/transitions/[slug]` as SSG (`●`) with 4 paths; open `/transitions/multi-line` in `pnpm --filter website dev`, change Quantity to 12 → preview updates, Code tab snippet shows `quantity: 12`, TS/JS toggle swaps source and CLI command.
- [ ] **Step 3: Commit** `feat(website): transition studio page`

---

### Task 14: Library page `/transitions`

**Files:**
- Create: `apps/website/src/app/transitions/page.tsx`, `apps/website/src/components/library/LibraryGrid.tsx` (client), `apps/website/src/components/library/TransitionCard.tsx`, `apps/website/src/components/library/usePreviewBudget.ts`
- Test: `apps/website/src/components/library/usePreviewBudget.test.ts`

**Interfaces:**
- Consumes: catalog, `PreviewStage`.
- Produces: `createPreviewBudget(max = 3): { request(id: string): boolean; release(id: string): void; active(): string[] }` — FIFO slots; `usePreviewBudget(id, visible): boolean` wraps it with `IntersectionObserver` visibility.
- Page: header ("Library", count), category filter chips generated from `categories` + "All", search by name/category, responsive grid (1/2/3 cols). Card: `PreviewStage autoplay={granted}` (static first frame otherwise), name, category, description, whole card is a `TransitionLink` to `/transitions/<slug>`. Empty state "No transitions match your search."

- [ ] **Step 1: Write failing tests**

```ts
test("grants at most 3 concurrent previews", () => { const b = createPreviewBudget(3); expect(["a","b","c","d"].map(b.request)).toEqual([true,true,true,false]); });
test("releasing a slot lets the next request through", () => { /* release("a"); request("d") → true */ });
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** tests → PASS; in dev, scrolling the grid shows only visible cards animating (≤ 3).
- [ ] **Step 5: Commit** `feat(website): library page with budgeted previews`

---

### Task 15: Home, Installation, 404 and the DotGrid background

**Files:**
- Create/Modify: `apps/website/src/app/page.tsx`, `apps/website/src/components/home/{Hero,CategoryStrip,InstallTeaser}.tsx`, `apps/website/src/components/home/DotGrid.tsx`, `apps/website/src/app/get-started/installation/page.tsx`, `apps/website/src/components/docs/{DocSection,CodeBlock}.tsx`, `apps/website/src/app/not-found.tsx`, `apps/website/src/app/opengraph-image.tsx`
- Test: `apps/website/src/components/home/DotGrid.test.tsx`

**Interfaces:**
- Consumes: `Button`, `TransitionLink`, catalog, `SITE`.
- Produces: `<DotGrid baseColor activeColor dotSize gap proximity />` — canvas; draws once on mount/resize (`ResizeObserver`), redraws only inside a `requestAnimationFrame` scheduled by `pointermove` within the canvas bounds (cached rect, refreshed on resize/scroll), no per-frame `getBoundingClientRect`, batches dots by color into one path per color, stops when not intersecting, renders a static grid under `prefers-reduced-motion`. No global click listener. Colors from CSS tokens (`getComputedStyle`).
- Home: Hero "Page transitions for **creative** devs." (accent word), subcopy "Install the source. Tune every value.", CTAs `Browse library` (primary, `TransitionLink` to `/transitions`) and the CLI command chip (copy); `CategoryStrip` from `categories`; `InstallTeaser` ("Install the source you need" — CLI, TS/JS) linking to Installation.
- Installation page sections (exact order): Requirements (Next.js App Router, React 19, GSAP) · Install a transition (`npx shadcn@latest add <url>/r/Draw-TS.json`, explain runtime is added once) · Add the provider (`app/layout.tsx` snippet with `TransitionProvider transition={draw}`) · Use links (`TransitionLink`, per-link override) · Provider options table (`transition`, `options`, `animateOnBack` false, `reducedMotion` "fade", `readyTimeout` 3000) · Performance note (raising `quantity`/lowering `squareSize` increases cost) · Manual installation (copy files from the Code tab).
- 404: short message + `Button` back to Library.

- [ ] **Step 1: Write failing tests**

```ts
test("DotGrid adds no window click listener", () => { /* spy window.addEventListener; render; no "click" */ });
test("DotGrid schedules no animation frame without pointer movement", () => { /* spy rAF after mount+initial draw → 0 further calls over fake time */ });
test("DotGrid draws a static grid with reduced motion and ignores pointer moves", () => {});
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the pages and components. `DotGrid` must tolerate `canvas.getContext("2d")` returning `null` (jsdom) without throwing.
- [ ] **Step 4: Run** tests → PASS; `pnpm --filter website build` → `/`, `/transitions`, `/get-started/installation` static (`○`).
- [ ] **Step 5: Commit** `feat(website): home, installation guide, 404 and optimized dot grid`

---

### Task 16: End-to-end and install verification

**Files:**
- Create: `apps/website/playwright.config.ts`, `apps/website/e2e/smoke.spec.ts`, `scripts/verify-install.mjs` (repo root)
- Modify: root `package.json` scripts (`test`, `e2e`, `verify:install`)

**Interfaces:**
- Consumes: the whole site and emitted registry.
- Produces: root scripts — `test` (package + website unit tests), `e2e` (Playwright against `next build && next start`), `verify:install`.

- [ ] **Step 1: Write the Playwright smoke tests**

```ts
test("every route renders", async ({ page }) => { for (const p of ["/", "/transitions", "/get-started/installation", ...slugs.map((s) => `/transitions/${s}`)]) { await page.goto(p); await expect(page.locator("h1")).toBeVisible(); } });
test("home CTA runs a real transition and leaves no overlay", async ({ page }) => {
  await page.goto("/"); await page.getByRole("link", { name: "Browse library" }).click();
  await expect(page).toHaveURL(/\/transitions$/); await expect(page.locator("[data-tmk-overlay]")).toHaveCount(0);
});
test("ctrl+click on a library card opens without the overlay", async ({ page, context }) => { /* new page event; overlay count 0 on original */ });
test("registry is served", async ({ request }) => { for (const n of ["registry", "runtime-TS", "Draw-TS", "Draw-JS"]) expect((await request.get(`/r/${n}.json`)).ok()).toBe(true); });
test("unknown slug returns 404", async ({ page }) => { const r = await page.goto("/transitions/nope"); expect(r?.status()).toBe(404); });
```

- [ ] **Step 2: Run** `pnpm e2e` → PASS (install browsers with `pnpm exec playwright install chromium` first).
- [ ] **Step 3: Static check** — `pnpm --filter website build` output: no route marked `ƒ` (dynamic); every page is `○` or `●`. Record the route table in the commit message body.
- [ ] **Step 4: Write `scripts/verify-install.mjs`**: creates a temp Next app (`pnpm create next-app@16.3.2 <tmp> --ts --app --no-tailwind --eslint --use-pnpm --yes`), starts the website (`next start` on port 3100 with `REGISTRY_BASE_URL=http://localhost:3100` registry build), runs `npx shadcn@latest init -d` then `npx shadcn@latest add http://localhost:3100/r/Draw-TS.json` in the temp app, writes a layout using `TransitionProvider` + two pages linked by `TransitionLink`, runs `next build`, exits non-zero on any failure. Repeat for `Draw-JS` into a JS app (`--js`).
- [ ] **Step 5: Run** `pnpm verify:install` → both builds pass. If shadcn places files differently than the `target` paths, fix `emit.ts` targets (Task 10) and re-run.
- [ ] **Step 6: Commit** `test: e2e smoke and install verification`
