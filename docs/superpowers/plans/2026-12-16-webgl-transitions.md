# WebGL Transitions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a second rendering engine (WebGL shaders) to TransMotionKit with five transitions (Liquid, Melt, Pixels, Ink, Slices) in color and photo modes, and show a GSAP/WebGL engine tag with a tooltip across the library.

**Architecture:** A WebGL transition is an ordinary `TransitionDefinition`. Its `View` renders a `<canvas>`, and its `build` returns paused GSAP timelines that tween a progress proxy and redraw the shader in `onUpdate`. A shared `webgl/` module handles GL plumbing, the shared GLSL (uniforms, noise, two-layer composition) and a `defineShaderTransition` factory, so each effect file only holds its options, defaults and one GLSL `shape` function. The runtime gets small additions: overlay-relative `origin`, `direction`, `supported()` (falls back to fade) and `coverColor()`.

**Tech Stack:** React 19, Next.js 16 App Router, GSAP 3 + `@gsap/react`, WebGL2 / GLSL ES 3.00, Vitest + jsdom + Testing Library, Playwright, shadcn registry.

**Spec:** `docs/superpowers/specs/2026-12-16-webgl-transitions-design.md` (builds on `docs/superpowers/specs/2026-10-12-transmotionkit-v1-design.md`)

## Before you start

- The branch has uncommitted work from the author that is not part of this plan: the in-progress `circle` transition, edits to `Draw.tsx`, `draw.test.tsx`, `registry.test.ts` and `square-fill.meta.ts`, plus the logo/favicon change (`Logo.tsx`, `src/app/icon.svg`, deleted `favicon.ico`, `public/media/tk-cover.jpg`). Ask the author to commit or stash it before Task 1. The contract tests glob every transition folder, so `circle` takes part in Task 1 (it needs `engine: "gsap"`), and Task 10 needs `public/media/tk-cover.jpg`.
- Package tests: `cd packages/transitions && pnpm vitest run <file>`. Website tests: `cd apps/website && pnpm vitest run <file>`. Typecheck: `pnpm tsc --noEmit` in each package.
- `apps/website/AGENTS.md`: this Next.js version has breaking changes. Read the relevant guide in `apps/website/node_modules/next/dist/docs/` before writing website code.

## Global Constraints

- Total default duration (cover + reveal) ≤ **2.5 s**; every transition passes the existing contract tests (duration, forbidden props, paused timelines with a `covered` label).
- No WebGL context, canvas or `requestAnimationFrame` loop alive after a transition ends; frames are drawn only inside GSAP `onUpdate`.
- Drawing resolution: `min(devicePixelRatio, 2)`, capped at **2,100,000** pixels per frame (scale down proportionally, CSS stretches the canvas).
- Dependencies stay `gsap` and `@gsap/react` only.
- Shaders are written from scratch; `docs/superpowers/cods/*` is a visual reference only. Never copy its GLSL.
- `engine: "gsap" | "webgl"` is required in every meta.
- Shader options: `colors: [string, string]`, `fill: "color" | "image"` (default `"color"`), `image` (default `""`), `duration` (seconds per half), `layerDelay` (0–0.6), `softness` (0–2).
- Site copy is in English. Tooltip copy is fixed, verbatim:
  - GSAP: `Animated with HTML/SVG elements driven by GSAP. Lightweight, runs in every browser, easy to tweak in code.`
  - WebGL: `Drawn by the GPU in a WebGL shader. Allows organic effects like liquid and ink at a fixed cost per pixel. Needs WebGL2; falls back to a fade without it.`
- Code that DOM-only users install never imports `webgl/`.

## Review Focus

1. **WebGL context lost mid-transition** (GPU reset, too many tabs): drawing must become a no-op. GSAP still drives timing, so the transition finishes and the page is revealed. *Test in Task 4.*
2. **Shader fails to compile on some GPU:** `build` throws an error carrying the compile log, and the runtime's existing error path cleans up and navigates. *Test in Task 4.*
3. **Overlay unmounted mid-cover** (back button, root unmount): the GL context is still released. *Test in Task 5.*
4. **Photo URL that 404s or lacks CORS:** the transition plays in color fill and nothing throws. *Test in Task 5.*
5. **Reduced motion on a WebGL transition:** the fade panel uses `colors[1]`, the color that actually covers the page, not `colors[0]`. *Test in Task 5.*

---

### Task 1: `engine` and `previewOptions` in meta, validation and catalog

**Files:**
- Modify: `packages/transitions/meta/defineMeta.ts`, `packages/transitions/meta/catalog.ts`, `packages/transitions/scripts/registry/validate.ts`, `packages/transitions/scripts/registry/emit.ts` (`catalogModule`)
- Modify: every `packages/transitions/transitions/*/*.meta.ts` (add `engine: "gsap"`, including `circle`)
- Test: `packages/transitions/test/registry.test.ts`

**Interfaces:**
- Produces:
  - `export type Engine = "gsap" | "webgl"` in `meta/defineMeta.ts`
  - `TransitionMeta.engine: Engine` (required)
  - `TransitionMeta.previewOptions?: Record<string, unknown>` (site only; merged over `defaults` in the studio and previews)
  - `CatalogEntry.engine: Engine` and `CatalogEntry.previewOptions: Record<string, unknown>` (emitted as `{}` when absent)

- [ ] **Step 1: Write failing tests** in `registry.test.ts`. First update the local `meta()` helper to include `engine: "gsap"`. Then:

```ts
test("rejects a meta without a valid engine", () => {
    expect(validateTransition("draw", draw, { ...drawMeta, engine: undefined as never })).toContainEqual(
        expect.stringContaining('engine must be "gsap" or "webgl"'),
    );
});

test("rejects previewOptions keys missing from defaults", () => {
    expect(validateTransition("draw", draw, { ...drawMeta, previewOptions: { nope: 1 } })).toContainEqual(
        expect.stringContaining('previewOptions key "nope" has no matching default'),
    );
});
// inside the emitRegistry describe:
test("catalog carries engine and previewOptions", async () => {
    const catalog = await readFile(catalogFile, "utf8");
    expect(catalog).toContain('engine: "gsap"');
    expect(catalog).toContain("previewOptions: {}");
});
```

- [ ] **Step 2: Run them and confirm they fail.** Run `pnpm vitest run test/registry.test.ts`. Expected: the 3 new tests FAIL, and the type errors in metas surface in `pnpm tsc --noEmit`.
- [ ] **Step 3: Implement.** Add the types. Validation messages, verbatim:
  - `` `${at} meta engine must be "gsap" or "webgl"` ``
  - `` `${at} previewOptions key "${key}" has no matching default` `` (check with `getOptionValue`)

  In `catalogModule`, emit `engine` and `previewOptions` (`JSON.stringify(meta.previewOptions ?? {})`) after `description`. Add `engine: "gsap"` to all 6 existing metas.
- [ ] **Step 4: Run the tests and typecheck.** Run `pnpm vitest run` and `pnpm tsc --noEmit` in `packages/transitions`. Then run `pnpm --dir apps/website registry` and `pnpm --dir apps/website exec tsc --noEmit`. Expected: all PASS, no type errors.
- [ ] **Step 5: Commit.** `git commit -m "feat(meta): engine and previewOptions on every transition"`

---

### Task 2: Runtime: overlay-relative `origin` and `direction`

**Files:**
- Create: `packages/transitions/runtime/overlayOrigin.ts`
- Modify: `runtime/types.ts`, `runtime/TransitionOverlay.tsx`, `runtime/TransitionRoot.tsx`, `scripts/registry/emit.ts` (add `"overlayOrigin.ts"` to `RUNTIME_FILES`), `test/contract.test.tsx` (`mount` passes `direction: "forward"`)
- Test: `packages/transitions/test/overlayOrigin.test.ts`, `packages/transitions/test/TransitionRoot.test.tsx`

**Interfaces:**
- Produces:
  - `TransitionContext.origin: { x: number; y: number }`: now **relative to the overlay's top-left corner**, clamped to `[0,width]×[0,height]`; the overlay center when there was no click
  - `TransitionContext.direction: "forward" | "back"`: `"back"` only in overlay mode `"back"`
  - `export function overlayOrigin(client: { x: number; y: number } | null, rect: { left: number; top: number }, width: number, height: number): { x: number; y: number }`
  - `OverlayRequest.origin: { x: number; y: number } | null`: client coordinates or `null`. `navigate` stores `origin ?? null` instead of the window center, and popstate/back stores `null`.

- [ ] **Step 1: Write failing tests.**

```ts
// overlayOrigin.test.ts
test("null → overlay center", () => expect(overlayOrigin(null, { left: 0, top: 0 }, 400, 200)).toEqual({ x: 200, y: 100 }));
test("subtracts the overlay offset", () => expect(overlayOrigin({ x: 150, y: 90 }, { left: 100, top: 40 }, 400, 200)).toEqual({ x: 50, y: 50 }));
test("clamps clicks outside the overlay", () => expect(overlayOrigin({ x: -20, y: 999 }, { left: 0, top: 0 }, 400, 200)).toEqual({ x: 0, y: 200 }));
```

In `TransitionRoot.test.tsx`, add a fixture whose `build` records its `ctx` (wrap `instantTransition.build`). Then:
- `test("build receives direction 'forward' and the click origin for a normal navigation")`: navigate with origin `{ x: 10, y: 20 }` and expect `ctx.direction === "forward"` and `ctx.origin` equal to `{ x: 10, y: 20 }` (jsdom rects are at 0,0).
- `test("build receives direction 'back' and the center origin on animated popstate")`: reuse the `animateOnBack` setup and expect `ctx.direction === "back"` and `ctx.origin` equal to `{ x: innerWidth / 2, y: innerHeight / 2 }`.

- [ ] **Step 2: Run them and confirm they fail.** Run `pnpm vitest run test/overlayOrigin.test.ts test/TransitionRoot.test.tsx`. Expected: FAIL (module missing, `direction` undefined).
- [ ] **Step 3: Implement.** In `TransitionOverlay`'s `useGSAP`, compute `overlayOrigin(request.origin, root.getBoundingClientRect(), size.width, size.height)` and `direction = mode === "back" ? "back" : "forward"`, then pass both to `build`.
- [ ] **Step 4: Run the full package tests and typecheck.** Run `pnpm vitest run` and `pnpm tsc --noEmit`. Expected: PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(runtime): overlay-relative origin and navigation direction"`

---

### Task 3: Runtime: `supported()` fallback and `coverColor()`

**Files:**
- Modify: `packages/transitions/runtime/types.ts`, `runtime/TransitionRoot.tsx`, `runtime/TransitionOverlay.tsx` (`fadeColor`)
- Test: `packages/transitions/test/TransitionRoot.test.tsx`

**Interfaces:**
- Produces two optional members on `TransitionDefinition<TOptions>`. Use method signatures to keep bivariance with `AnyTransition`:
  - `supported?(): boolean`
  - `coverColor?(options: Required<TOptions>): string`
- Behavior:
  - In `navigate`, if `definition.supported?.() === false`, the mode is `"fade"`, even with `reducedMotion: "none"`.
  - On animated popstate, if the default transition is unsupported, no overlay is mounted.
  - `fadeColor(definition, options)` returns `definition.coverColor?.(options)` and otherwise falls back to the current logic.

- [ ] **Step 1: Write failing tests:**
  - `test("an unsupported transition plays the fade panel instead of its View")`: fixture `{ ...instantTransition, supported: () => false }`. Expect `[data-tmk-fade]` present and the `panel` test id absent.
  - `test("fade uses coverColor when the transition defines it")`: fixture with `coverColor: () => "#abcdef"` and reduced motion on. Expect the fade panel's `style.background` to be `rgb(171, 205, 239)`.
  - `test("animated popstate with an unsupported transition mounts no overlay")`.
- [ ] **Step 2: Run them and confirm they fail.** Run `pnpm vitest run test/TransitionRoot.test.tsx`. Expected: the 3 new tests FAIL.
- [ ] **Step 3: Implement.** Thread `definition` into `fadeColor`.
- [ ] **Step 4: Run the package tests and typecheck.** Expected: PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(runtime): fade fallback for unsupported transitions and coverColor"`

---

### Task 4: `webgl/stage.ts`: GL plumbing and test stub

**Files:**
- Create: `packages/transitions/webgl/stage.ts`, `packages/transitions/test/webglStub.ts`
- Test: `packages/transitions/test/webgl/stage.test.ts`, `packages/transitions/test/webgl/supported.test.ts`

**Interfaces:**
- Produces (`webgl/stage.ts`):

```ts
export const MAX_DPR = 2;
export const MAX_PIXELS = 2_100_000;
export type Uniform = number | readonly [number, number] | readonly [number, number, number];
export type ShaderStage = {
    /** Float uniforms by name (1f/2f/3f by length); unknown names are ignored. */
    setUniforms(values: Record<string, Uniform>): void;
    /** Uploads to texture unit 0 (`uImage`) and sets `uImageScale` for a centered cover fit. */
    setImage(image: HTMLImageElement): void;
    /** Draws one frame; no-op when the context is lost or the stage is disposed. */
    draw(): void;
    /** Idempotent: deletes GL objects and calls WEBGL_lose_context.loseContext() once. */
    dispose(): void;
};
export function createShaderStage(canvas: HTMLCanvasElement, fragment: string, vertex: string): ShaderStage;
export function drawingSize(width: number, height: number, dpr: number): { width: number; height: number };
export function isWebGL2Supported(): boolean; // probes once, caches the result
export function hexToRgb(hex: string): [number, number, number]; // #rgb or #rrggbb → 0..1
```

- `createShaderStage` throws `Error("[TransMotionKit] WebGL2 is unavailable")` when `getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false })` returns null. On a compile or link failure it throws an `Error` whose message contains the info log.
- Produces (`test/webglStub.ts`): `installWebGLStub(overrides?: Partial<FakeGL>): FakeGL`. It spies `HTMLCanvasElement.prototype.getContext` and returns the fake for `"webgl2"`, null otherwise. `FakeGL` exposes:
  - `draws: number` (incremented by `drawArrays`)
  - `uniforms: Map<string, number[]>` (last value per uniform name; `getUniformLocation` returns `{ name }`)
  - `loseContext: Mock`
  - `contextLost: boolean` (read by `isContextLost`)
  - `shaderOk` / `programOk: boolean`
  - `infoLog: string`

  Unknown members are no-op functions, and GL constants are numbers.

- [ ] **Step 1: Write failing tests** (`stage.test.ts`, `beforeEach(() => installWebGLStub())`, `afterEach(vi.restoreAllMocks)`):

```ts
test("draw issues one draw call", () => { const gl = installWebGLStub(); createShaderStage(canvas(), FRAG, VERT).draw(); expect(gl.draws).toBe(1); });
test("setUniforms records floats by name", () => { /* setUniforms({ uProgress: 0.5, uOrigin: [0.25, 0.75] }) → gl.uniforms.get("uOrigin") toEqual [0.25, 0.75] */ });
test("throws when WebGL2 is unavailable", () => { /* getContext → null */ expect(() => createShaderStage(canvas(), FRAG, VERT)).toThrow("WebGL2 is unavailable"); });
test("throws with the compile log when a shader fails", () => { installWebGLStub({ shaderOk: false, infoLog: "ERROR: 0:3 bad" }); expect(() => createShaderStage(canvas(), FRAG, VERT)).toThrow("ERROR: 0:3 bad"); });
test("draw is a no-op when the context is lost", () => { const gl = installWebGLStub(); const s = createShaderStage(canvas(), FRAG, VERT); gl.contextLost = true; expect(() => s.draw()).not.toThrow(); expect(gl.draws).toBe(0); });
test("dispose releases the context once", () => { /* dispose(); dispose(); */ expect(gl.loseContext).toHaveBeenCalledTimes(1); });
test("drawingSize keeps CSS size at dpr 1", () => expect(drawingSize(1280, 720, 1)).toEqual({ width: 1280, height: 720 }));
test("drawingSize caps dpr at 2 and pixels at MAX_PIXELS, keeping aspect", () => {
    const { width, height } = drawingSize(1920, 1080, 3);
    expect(width * height).toBeLessThanOrEqual(MAX_PIXELS);
    expect(width / height).toBeCloseTo(1920 / 1080, 2);
});
test("hexToRgb reads short and long hex", () => { expect(hexToRgb("#fff")).toEqual([1, 1, 1]); expect(hexToRgb("#22D3EE")[0]).toBeCloseTo(0x22 / 255); });
```

`supported.test.ts`: use `vi.resetModules()` and a dynamic import per test. Expect `isWebGL2Supported()` to be `true` with the stub, `false` when `getContext` returns null, and the probe to run only once when called twice.

- [ ] **Step 2: Run them and confirm they fail.** Run `pnpm vitest run test/webgl`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement `stage.ts` and `webglStub.ts`.**
  - `drawingSize`: ratio `min(dpr, MAX_DPR)`. If `w*h > MAX_PIXELS`, scale both by `sqrt(MAX_PIXELS / (w*h))`. Floor the result, with a minimum of 1.
  - Geometry: a VAO with no buffers; the vertex shader uses `gl_VertexID` for a single full-screen triangle drawn with `drawArrays(TRIANGLES, 0, 3)`.
- [ ] **Step 4: Run the tests.** Expected: PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(webgl): shader stage with resolution cap, safe draw and disposal"`

---

### Task 5: Shared GLSL and `defineShaderTransition`

**Files:**
- Create: `packages/transitions/webgl/glsl.ts`, `packages/transitions/webgl/shaderTransition.tsx`
- Test: `packages/transitions/test/webgl/shaderTransition.test.tsx`

**Interfaces:**
- Consumes: Task 4 `createShaderStage`, `drawingSize`, `isWebGL2Supported`, `hexToRgb`; Task 2 `ctx.origin`/`ctx.direction`; Task 3 `supported`/`coverColor`.
- Produces (`webgl/glsl.ts`):
  - `export const VERTEX: string`
  - `export function fragmentFor(shape: string): string`, which returns PRELUDE + `shape` + COMPOSE
- **GLSL contract.** Every effect defines `float shape(vec2 uv, float q, float layer)`:
  - `uv` is in `[0,1]`, y down. Use `uRes` for the aspect ratio.
  - `q` is that layer's progress.
  - `layer` is 0 or 1.
  - The return value is signed: **> 0 inside the covered region**.
  - It **must be < 0 for every pixel at q = 0 and > 0 for every pixel at q = 1**.
- **PRELUDE** (`#version 300 es`, `precision highp float`) declares these uniforms:
  - `uRes` (vec2, drawing px), `uProgress`, `uPhase` (0 cover, 1 reveal), `uTime` (s)
  - `uOrigin` (vec2, 0..1, y down), `uDirection` (1 forward, −1 back)
  - `uColorA`, `uColorB` (vec3), `uLag`, `uSoft`, `uFill` (0/1)
  - `uImage` (sampler2D), `uImageScale` (vec2)

  It also defines `hash`, `noise` (value noise) and `fbm` (5 octaves).
- **COMPOSE** (the `main`, written from scratch):
  - Layer progress, with `lag = uLag`:
    - cover: `qa = clamp(p/(1-lag))`, `qb = clamp((p-lag)/(1-lag))`
    - reveal: `qb = clamp(p/(1-lag))`, `qa = clamp((p-lag)/(1-lag))`
  - Signed value per layer: `s = uPhase < 0.5 ? shape : -shape`.
  - Coverage: `smoothstep(-w, w, s)` with `w = fwidth(s)*0.75 + uSoft*0.01*sin(PI*q)`.
  - `B` is `uColorB`, or `texture(uImage, (uv-0.5)*uImageScale+0.5).rgb` when `uFill > 0.5`.
  - Output premultiplied: `col = A*ca*(1-cb) + B*cb`, `alpha = ca*(1-cb) + cb`.
- Produces (`webgl/shaderTransition.tsx`):

```ts
export type ShaderOptions = {
    colors?: [string, string]; fill?: "color" | "image"; image?: string;
    duration?: number; layerDelay?: number; softness?: number;
};
export function defineShaderTransition(config: {
    name: string;
    defaults: Required<ShaderOptions>;
    /** GLSL source defining `float shape(vec2 uv, float q, float layer)`. */
    shape: string;
    /** GSAP ease for both halves. Default "power4.inOut". */
    ease?: string;
}): TransitionDefinition<ShaderOptions>;
```

- **Behavior:**
  - `View` renders `<canvas data-tmk-shader aria-hidden>` sized `drawingSize(width, height, devicePixelRatio)`, with CSS `position:absolute; inset:0; width:100%; height:100%; display:block`. A `useEffect` cleanup disposes the stage registered for that canvas, through a module `WeakMap<HTMLCanvasElement, ShaderStage>`.
  - `build` creates the stage and registers it, then sets the constant uniforms once: `uRes`, `uOrigin = [origin.x/width, origin.y/height]`, `uDirection`, `uColorA/B`, `uLag` (clamped 0–0.6), `uSoft` (clamped 0–2), `uFill = 0`, `uImageScale = [1, 1]`.
  - When `fill === "image" && image`, it creates `new Image()` with `crossOrigin = "anonymous"`. `onload` (if not disposed) calls `setImage` and sets `uFill = 1`. `onerror` does nothing.
  - `cover`: a paused timeline that tweens proxy `{ p: 0 → 1 }` over `duration` with the ease. `onUpdate` sets `uProgress`, `uPhase: 0`, `uTime` and draws. Then `.addLabel("covered")`.
  - `reveal`: same, with `uPhase: 1`.
  - `supported` = `isWebGL2Supported`; `coverColor` = `(o) => o.colors[1]`.

- [ ] **Step 1: Write failing tests.** Use a fixture `defineShaderTransition({ name: "fixture", defaults: { colors: ["#ff0000", "#0000ff"], fill: "color", image: "", duration: 1, layerDelay: 0.3, softness: 1 }, shape: "float shape(vec2 uv, float q, float layer) { return q - 0.5; }" })`, `installWebGLStub()` in `beforeEach`, and the same `mount` as `contract.test.tsx` but with `origin`/`direction` parameters.
  - `test("returns paused timelines; each half lasts duration; cover has 'covered'")`
  - `test("cover.progress(1) draws with uProgress 1 and uPhase 0")`
  - `test("reveal draws with uPhase 1")`
  - `test("origin is normalized and back flips uDirection")`: origin `{ x: 320, y: 180 }` on 1280×720 gives `uOrigin` `[0.25, 0.25]`, and `direction: "back"` gives `uDirection` `[-1]`.
  - `test("unmounting mid-cover releases the GL context")`: play `cover.progress(0.4)`, call RTL `unmount()`, then expect `loseContext` called once.
  - `test("photo fill: anonymous CORS image, uFill becomes 1 on load")`: stub `globalThis.Image` with a class that captures instances.
  - `test("photo that fails to load keeps color fill and the transition still completes")`: call `onerror()`, then `cover.progress(1)` and `reveal.progress(1)`. Expect no throw and `uFill` `[0]`.
  - `test("color fill never creates an Image")`
  - `test("coverColor returns colors[1]")`
  - `test("fragmentFor embeds the shape and a main")`
  - `test("reduced motion: TransitionRoot fades with colors[1]")`: use `TransitionRoot` with the fixture, `reducedMotion.matches = true` and the fake adapter. Expect the fade background `rgb(0, 0, 255)`.
- [ ] **Step 2: Run them and confirm they fail.** Run `pnpm vitest run test/webgl/shaderTransition.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement `glsl.ts` and `shaderTransition.tsx`.**
- [ ] **Step 4: Run the full package tests and typecheck.** Expected: PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(webgl): shared GLSL composition and defineShaderTransition"`

---

### Task 6: Liquid, Pixels and Ink (origin-driven effects)

**Files:**
- Create: `packages/transitions/meta/shaderMeta.ts`
- Create: `transitions/liquid/Liquid.tsx`, `transitions/liquid/liquid.meta.ts`
- Create: `transitions/pixels/Pixels.tsx`, `transitions/pixels/pixels.meta.ts`
- Create: `transitions/ink/Ink.tsx`, `transitions/ink/ink.meta.ts`
- Modify: `packages/transitions/test/contract.test.tsx` (`beforeEach(() => installWebGLStub())`, `afterEach(vi.restoreAllMocks)`)

**Interfaces:**
- Consumes: Task 5 `defineShaderTransition`, `ShaderOptions`; Task 1 `engine`, `previewOptions`.
- Produces (`meta/shaderMeta.ts`, site only):
  - `export const SHADER_CONTROLS: Control[]`, in this order:
    - `fill`: select, label `"Fill"`, options Color/`"color"` and Photo/`"image"`
    - `colors.0`: `"Color 1"`
    - `colors.1`: `"Color 2"`
    - `duration`: `"Duration"`, 0.4–1.25, step 0.05
    - `layerDelay`: `"Layer delay"`, 0–0.6, step 0.05
    - `softness`: `"Softness"`, 0–2, step 0.1
  - `export const SHADER_PREVIEW = { image: "/media/tk-cover.jpg" }`
- Each effect file has this shape: `export type LiquidOptions = ShaderOptions;`, `const liquid = defineShaderTransition({ name: "liquid", defaults, shape: /* glsl */ \`...\` });`, `export default liquid;`. Write a short comment above the GLSL saying what to tweak (speed, wobble amount, grid size).
- Defaults for all three: `fill: "color"`, `image: ""`, `duration: 1.1`, `layerDelay: 0.3`, `softness: 1`. Colors:
  - Liquid `["#8B5CF6", "#120F17"]`
  - Pixels `["#22D3EE", "#0E7490"]`
  - Ink `["#22D3EE", "#0B1220"]`
- Metas:
  - `engine: "webgl"`, `controls: SHADER_CONTROLS`, `previewOptions: SHADER_PREVIEW`
  - Categories: Liquid `organic`, Pixels `grid`, Ink `organic`
  - One-sentence English descriptions, in the style of the existing metas

**What each `shape` must look like.** Each one is written from scratch, keeps the GLSL contract from Task 5, and grows from `uOrigin`. `d` is the aspect-corrected distance to `uOrigin`, and `far` is the distance to the farthest corner.
- **Liquid:** a blob with soft, wavy edges. Use `q*(far + margin) - d - wobble`. `wobble` is a slowly drifting `fbm` of `(uv*aspect, layer, uTime)`, faded to 0 near the origin, so the click point is always covered first. The second layer gets a different noise offset.
- **Pixels:** a grid of about 22 rows of square cells. Each cell has a delay of `distance(cell center, origin)/far` scaled to ≤ 0.6, plus a small noise jitter. Its local progress eases 0→1 and drives a rounded-box SDF, slightly larger than the cell (×1.06) when full so there are no seams. Every cell must reach full size by q = 1.
- **Ink:** turbulent ink. Warp the domain twice with `fbm`, then combine the noise with `d/far`. The covered value is `q*k - mix` with a margin, so q = 1 covers everything.

- [ ] **Step 1: Add the stub to `contract.test.tsx` and write `shaderMeta.ts` plus the three metas.** The GLSL itself can't be unit-tested, because the stub compiles anything. The contract tests are the automated gate, and Step 4 is the real check of the shapes.
- [ ] **Step 2: Implement the three effect files and their `shape` functions.**
- [ ] **Step 3: Run the package tests and typecheck.** The contract suite must list `liquid`, `pixels` and `ink`. Run `pnpm vitest run` and `pnpm tsc --noEmit`. Expected: PASS (duration 2.2 s ≤ 2.5 s; 0 animated elements; no forbidden props).
- [ ] **Step 4: Check by eye.** Run `pnpm --dir apps/website dev` and open `/transitions/liquid`, `/transitions/pixels` and `/transitions/ink`. For each, in both Fill modes, check the following. The preview shows the TK photo once Task 10 lands; until then Photo falls back to Color 2, which is expected.
  - The cover starts at the stage center and ends fully opaque.
  - The reveal opens from the same point and ends with no leftover pixels.
  - There are no seams.
  - The browser console shows no WebGL errors.
- [ ] **Step 5: Commit.** `git commit -m "feat(transitions): Liquid, Pixels and Ink WebGL transitions"`

---

### Task 7: Melt and Slices (direction-driven effects)

**Files:**
- Create: `transitions/melt/Melt.tsx`, `transitions/melt/melt.meta.ts`, `transitions/slices/Slices.tsx`, `transitions/slices/slices.meta.ts`

**Interfaces:**
- Consumes: Task 5 and Task 6 (`SHADER_CONTROLS`, `SHADER_PREVIEW`).
- Defaults: as in Task 6. Colors:
  - Melt `["#F472B6", "#1A1D23"]`
  - Slices `["#8B5CF6", "#0E7490"]`
- Categories: Melt `organic`, Slices `wipe`.
- Both use `y = uDirection > 0.0 ? uv.y : 1.0 - uv.y`, so forward runs top→bottom and back runs bottom→top. Both ignore `uOrigin`.

**Shapes:**
- **Melt:** a front that comes down from the top. Its height varies along x with `fbm` (broad "body"), plus sharpened narrow "strands" that read as drips. The covered value is `front(q, x) - y`. Make sure the lowest drip clears `y = 1` at q = 1 and the highest edge stays above `y = 0` at q = 0.
- **Slices:** 7 vertical bands, sheared by about 0.2 so they lean. Band order follows the direction. Each band's delay is `order/7*0.4`; its local progress uses an ease-out and moves a horizontal front from just above the top to just below the bottom.

- [ ] **Step 1: Write both metas.**
- [ ] **Step 2: Implement both effect files and their `shape` functions.**
- [ ] **Step 3: Run the package tests and typecheck.** Expected: PASS, and the contract suite lists `melt` and `slices`.
- [ ] **Step 4: Check by eye** at `/transitions/melt` and `/transitions/slices`, in both Fill modes, using the same checks as Task 6. To check direction, temporarily set `uDirection = -1` (or pass `direction: "back"` from a scratch page), confirm the motion reverses, then revert.
- [ ] **Step 5: Commit.** `git commit -m "feat(transitions): Melt and Slices WebGL transitions"`

---

### Task 8: Registry: separate `webgl` item

**Files:**
- Modify: `packages/transitions/scripts/registry/emit.ts`
- Test: `packages/transitions/test/registry.test.ts`

**Interfaces:**
- Produces:
  - Items `webgl-TS` / `webgl-JS` (title `"TransMotionKit WebGL"`), containing `webgl/stage.ts`, `webgl/glsl.ts` and `webgl/shaderTransition.tsx`, with targets under `components/transmotionkit/webgl/`.
  - Transition items whose `meta.engine === "webgl"` have `registryDependencies: [runtime, webgl]`. GSAP items stay `[runtime]`.
  - The transition-file rewrite also maps `../../webgl/` to `../webgl/`.

- [ ] **Step 1: Write failing tests** (inside the `emitRegistry` describe):

```ts
test("writes webgl items with the three helper files", async () => { /* read webgl-TS.json; files targets end with webgl/stage.ts, webgl/glsl.ts, webgl/shaderTransition.tsx */ });
test("WebGL transitions depend on runtime and webgl; GSAP ones only on runtime", async () => {
    const liquid = JSON.parse(await readFile(join(outDir, "Liquid-TS.json"), "utf8"));
    expect(liquid.registryDependencies).toEqual(["https://tmk.dev/r/runtime-TS.json", "https://tmk.dev/r/webgl-TS.json"]);
    const multi = JSON.parse(await readFile(join(outDir, "MultiLine-TS.json"), "utf8"));
    expect(multi.registryDependencies).toEqual(["https://tmk.dev/r/runtime-TS.json"]);
});
test("WebGL transition source imports webgl relative to its installed location", async () => { /* Liquid content contains '../webgl/shaderTransition' and not '../../webgl/' */ });
test("webgl JS item compiles to .js/.jsx with no TypeScript syntax", async () => { /* mirror the existing JS test for webgl-JS */ });
```

- [ ] **Step 2: Run them and confirm they fail.** Run `pnpm vitest run test/registry.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Use a `WEBGL_FILES` list next to `RUNTIME_FILES`.
- [ ] **Step 4: Run the package tests, then regenerate the registry.** Run `pnpm --dir apps/website registry` and confirm the command prints `Registry written`. Expected: PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(registry): ship WebGL helpers as their own item"`

---

### Task 9: Engine tag with tooltip (library card and transition page)

**Files:**
- Create: `apps/website/src/components/library/EngineTag.tsx`
- Modify: `apps/website/src/components/library/TransitionCard.tsx`, `apps/website/src/app/transitions/[slug]/page.tsx`
- Test: `apps/website/src/components/library/EngineTag.test.tsx`

**Interfaces:**
- Consumes: Task 1 `CatalogEntry.engine`, `Engine`.
- Produces:
  - `export const ENGINE_INFO: Record<Engine, { label: "GSAP" | "WebGL"; description: string }>`, with the descriptions verbatim from Global Constraints
  - `export function EngineTag(props: { engine: Engine; focusable?: boolean; descriptionId?: string }): JSX.Element`
- Behavior:
  - A small chip with the label, styled with the site tokens. GSAP and WebGL are told apart by a subtle tint, and the chip stays quieter than the transition name.
  - The tooltip (`role="tooltip"`, id = `descriptionId`) shows the description on hover. With `focusable`, the chip gets `tabIndex={0}` and also shows the tooltip on focus (CSS `group-hover`/`group-focus-visible` is enough).
  - **Card:** render the chip next to the category with `focusable={false}`. Pass `aria-describedby={descriptionId}` to the `TransitionLink`, which forwards anchor props. The tooltip id comes from `useId()`. The chip has no `tabIndex`, because there is no interactive element inside a link.
  - **Transition page:** render it next to the category line above the `h1`, with `focusable`.

- [ ] **Step 1: Write failing tests:**
  - `test("renders the WebGL label and its tooltip text")`
  - `test("renders the GSAP label and its tooltip text")`
  - `test("is not focusable by default")`: expect no `tabindex`.
  - `test("focusable chip has tabIndex 0 and is described by its tooltip")`
- [ ] **Step 2: Run them and confirm they fail.** Run `cd apps/website && pnpm vitest run src/components/library/EngineTag.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement `EngineTag` and wire it into the card and the page.**
- [ ] **Step 4: Run the website tests and typecheck, then check by eye.** Run `pnpm vitest run` and `pnpm exec tsc --noEmit`. Expected: PASS. On `/transitions`, hovering a WebGL chip shows the WebGL text. On `/transitions/liquid`, tabbing to the chip shows the tooltip.
- [ ] **Step 5: Commit.** `git commit -m "feat(site): GSAP/WebGL engine tag with explanatory tooltip"`

---

### Task 10: Preview photo, usage snippet and Installation note

**Files:**
- Modify: `apps/website/src/lib/catalog.ts`, `apps/website/src/components/library/TransitionCard.tsx`, `apps/website/src/app/transitions/[slug]/TransitionStudio.tsx`, `apps/website/src/components/studio/usageSnippet.ts`, and the Installation page under `apps/website/src/app/get-started/installation/`
- Test: `apps/website/src/components/studio/usageSnippet.test.ts`, `apps/website/src/lib/catalog.test.ts` (create)

**Interfaces:**
- Consumes: Task 1 `CatalogEntry.previewOptions`.
- Produces:
  - `export function previewDefaults(entry: Pick<CatalogEntry, "defaults" | "previewOptions">): Record<string, unknown>`, which returns `{ ...defaults, ...previewOptions }`. The card's `options`, and the studio's initial state, Reset and "changed" check, all use it instead of `entry.defaults`.
  - `buildUsageSnippet(entry: Pick<CatalogEntry, "pascalName" | "slug" | "defaults" | "previewOptions">, options)`:
    - It compares against `previewDefaults(entry)`, so the site photo path is never "changed".
    - When `options.fill === "image"`, it emits the line `        image: "/your-image.jpg", // same origin, or served with CORS` instead of the site path.
  - Installation page: a short "WebGL transitions" note. It says they need WebGL2 and fall back to a fade without it, and that a photo must be served from the same origin or with CORS.

- [ ] **Step 1: Write failing tests:**

```ts
// catalog.test.ts
test("previewDefaults merges previewOptions over defaults", () =>
    expect(previewDefaults({ defaults: { fill: "color", image: "" }, previewOptions: { image: "/media/tk-cover.jpg" } }))
        .toEqual({ fill: "color", image: "/media/tk-cover.jpg" }));
// usageSnippet.test.ts: shader entry with defaults { fill: "color", image: "" } and previewOptions { image: "/media/tk-cover.jpg" }
test("site preview photo is not shown as a changed option", () => { /* options = previewDefaults(entry) → no "options=" */ });
test("photo fill shows a placeholder image, never the site path", () => {
    const snippet = buildUsageSnippet(shaderEntry, { ...previewDefaults(shaderEntry), fill: "image" });
    expect(snippet).toContain('fill: "image",');
    expect(snippet).toContain('image: "/your-image.jpg", // same origin, or served with CORS');
    expect(snippet).not.toContain("/media/tk-cover.jpg");
});
```

Give the existing snippet test entry `previewOptions: {}`.
- [ ] **Step 2: Run them and confirm they fail.** Run `cd apps/website && pnpm vitest run src/lib/catalog.test.ts src/components/studio/usageSnippet.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement it and write the Installation note.**
- [ ] **Step 4: Run the website tests and typecheck, then check by eye.** Expected: PASS. On `/transitions/ink`, choosing Fill → Photo shows the TK monogram in the preview, and the Code tab shows the placeholder.
- [ ] **Step 5: Commit.** `git commit -m "feat(site): TK preview photo for WebGL transitions; placeholder image in snippets"`

---

### Task 11: End-to-end check, performance measurement and conditional warm-up

**Files:**
- Modify: `apps/website/e2e/smoke.spec.ts`
- Conditional (Step 4 only): `packages/transitions/runtime/types.ts`, `runtime/context.ts`, `runtime/TransitionRoot.tsx`, `runtime/TransitionLink.tsx`, `webgl/shaderTransition.tsx`

**Interfaces (conditional on Step 3):**
- Adds an optional `prepare?(): void` member to `TransitionDefinition`.
- `TransitionKit` exposes `transition: AnyTransition` (the root's default).
- `TransitionLink` calls `(transition ?? kit.transition).prepare?.()` on `pointerenter` and `focus`.
- `defineShaderTransition` implements `prepare` once per page. It compiles `fragmentFor(shape)` in a throwaway canvas, then calls `loseContext()`, so no context stays alive.

- [ ] **Step 1: Write the e2e test:**

```ts
test("a WebGL transition draws on a canvas and leaves nothing behind", async ({ page }) => {
    await page.goto("/transitions/liquid");
    await page.getByRole("button", { name: /pause previews/i }).click(); // check PlaybackToggle for the exact name
    await expect(page.locator('[data-tmk-overlay="contained"]')).toHaveCount(0, { timeout: 5000 });
    await page.getByRole("button", { name: "Replay" }).click();
    await expect(page.locator('[data-tmk-overlay="contained"] canvas[data-tmk-shader]')).toBeAttached();
    await expect(page.locator("canvas[data-tmk-shader]")).toHaveCount(0, { timeout: 5000 });
});
```

- [ ] **Step 2: Run it.** Run `cd apps/website && pnpm e2e -g "WebGL transition"`. Expected: PASS. Then run the full `pnpm e2e`. Expected: all PASS.
- [ ] **Step 3: Manual check (author, laptop with integrated GPU, 1080p).** In Chrome DevTools → Performance, record a Liquid and an Ink run on the site. Note:
  - (a) the time from the click to the first canvas frame;
  - (b) whether frames hold 60 fps.

  Write both numbers in the PR description.
- [ ] **Step 4: Only if (a) > 50 ms,** implement the warm-up described in the Interfaces above. Test it: `TransitionLink` calls `prepare` on hover and focus; `prepare` disposes its context (`loseContext` called once) and runs only once per definition. Then re-measure.
- [ ] **Step 5: Commit.** `git commit -m "test(e2e): WebGL transition leaves no canvas behind"`. If Step 4 ran, add a separate commit: `feat(runtime): warm up shader compilation on link hover`.
