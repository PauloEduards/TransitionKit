import { render } from "@testing-library/react";
import gsap from "gsap";

import type { TransitionMeta } from "../meta/defineMeta";
import { getOptionValue } from "../meta/optionPath";
import type { AnyTransition, TransitionTimelines } from "../runtime/types";
import {
    MAX_DURATION,
    MAX_ELEMENTS,
    collectTargets,
    findForbiddenProps,
    totalDuration,
} from "./budget";
import { installWebGLStub } from "./webglStub";

const definitions = import.meta.glob<AnyTransition>("../transitions/*/[A-Z]*.tsx", {
    eager: true,
    import: "default",
});
const metas = import.meta.glob<TransitionMeta>("../transitions/*/*.meta.ts", {
    eager: true,
    import: "default",
});

const folderOf = (path: string) => path.split("/").at(-2) as string;

const entries = Object.entries(definitions).map(([path, definition]) => {
    const folder = folderOf(path);
    const meta = Object.entries(metas).find(([metaPath]) => folderOf(metaPath) === folder)?.[1];
    return { folder, definition, meta };
});

// jsdom has no WebGL: shader transitions draw into a fake context.
beforeEach(() => {
    installWebGLStub();
});
afterEach(() => {
    vi.restoreAllMocks();
});

const WIDTH = 1280;
const HEIGHT = 720;

function mount(definition: AnyTransition) {
    const { container } = render(
        <div style={{ position: "relative", width: WIDTH, height: HEIGHT }}>
            <definition.View options={definition.defaults} width={WIDTH} height={HEIGHT} />
        </div>,
    );
    const root = container.firstElementChild as HTMLElement;
    const before = [...root.querySelectorAll<HTMLElement | SVGElement>("*")].map(
        (el) => el.getAttribute("style") ?? "",
    );

    let timelines!: TransitionTimelines;
    const ctx = gsap.context(() => {
        timelines = definition.build(
            { root, width: WIDTH, height: HEIGHT, origin: { x: WIDTH / 2, y: HEIGHT / 2 }, direction: "forward" },
            definition.defaults,
        );
    }, root);

    return { root, before, timelines, ctx };
}

describe.each(entries)("$folder", ({ folder, definition, meta }) => {
    test("build returns paused timelines with a 'covered' label on cover", () => {
        const { timelines } = mount(definition);

        expect(timelines.cover.paused()).toBe(true);
        expect(timelines.reveal.paused()).toBe(true);
        expect(timelines.cover.labels.covered).toBeTypeOf("number");
    });

    test(`≤ ${MAX_ELEMENTS} animated elements with defaults`, () => {
        const { timelines } = mount(definition);
        const size = collectTargets(timelines).size;

        // A shader tweens a plain progress object and draws on one canvas: no DOM targets.
        if (meta?.engine === "webgl") expect(size).toBe(0);
        else expect(size).toBeGreaterThan(0);
        // A declared exception caps its own count (and tests that cap itself).
        if (!meta?.budgetExceptions?.includes("elementCount")) {
            expect(size).toBeLessThanOrEqual(MAX_ELEMENTS);
        }
    });

    test(`total duration ≤ ${MAX_DURATION}s with defaults`, () => {
        const { timelines } = mount(definition);

        expect(totalDuration(timelines)).toBeLessThanOrEqual(MAX_DURATION);
    });

    test("uses no forbidden properties (beyond declared budget exceptions)", () => {
        const { timelines } = mount(definition);
        const allowed = new Set<string>(meta?.budgetExceptions ?? []);

        expect(findForbiddenProps(timelines).filter((prop) => !allowed.has(prop))).toEqual([]);
    });

    test("meta slug equals folder name and every control key exists in defaults", () => {
        expect(meta, `missing ${folder}.meta.ts`).toBeDefined();
        expect(meta?.slug).toBe(folder);

        for (const control of meta?.controls ?? []) {
            expect(getOptionValue(definition.defaults, control.key), control.key).not.toBeUndefined();
        }
    });

    test("after context revert no inline styles from GSAP remain", () => {
        const { root, before, timelines, ctx } = mount(definition);

        timelines.cover.progress(1);
        timelines.reveal.progress(0.5);
        ctx.revert();

        const after = [...root.querySelectorAll<HTMLElement | SVGElement>("*")].map(
            (el) => el.getAttribute("style") ?? "",
        );
        expect(after).toEqual(before);
    });
});

test("discovers at least one transition", () => {
    expect(entries.length).toBeGreaterThanOrEqual(1);
});
