// @vitest-environment node
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, posix } from "node:path";
import ts from "typescript";

import type { TransitionMeta } from "../meta/defineMeta";
import type { AnyTransition } from "../runtime/types";
import { emitRegistry } from "../scripts/registry/emit";
import { toJs } from "../scripts/registry/toJs";
import { validateTransition } from "../scripts/registry/validate";
import draw from "../transitions/draw/Draw";
import drawMeta from "../transitions/draw/draw.meta";

const def = (defaults: Record<string, unknown>): AnyTransition => ({
    name: "draw",
    defaults,
    View: () => null,
    build: () => ({}) as never,
});
const meta = (controls: TransitionMeta["controls"]): TransitionMeta => ({
    slug: "draw",
    name: "Draw",
    category: "draw",
    description: "d",
    engine: "gsap",
    controls,
});
const number = (min: number, max: number, step: number) =>
    ({ key: "n", type: "number", label: "N", min, max, step }) as const;

test("accepts a valid transition", () => {
    expect(validateTransition("draw", draw, drawMeta)).toEqual([]);
});

test("rejects slug that differs from folder", () => {
    expect(validateTransition("draw", draw, { ...drawMeta, slug: "drw" })).toContainEqual(
        expect.stringContaining("slug"),
    );
});

test("rejects definition name that differs from folder", () => {
    expect(validateTransition("draw", { ...draw, name: "other" }, drawMeta)).toContainEqual(
        expect.stringContaining("name"),
    );
});

test("rejects missing metadata text", () => {
    expect(validateTransition("draw", draw, { ...drawMeta, description: "" })).toContainEqual(
        expect.stringContaining("description"),
    );
});

test("rejects control key missing from defaults", () => {
    expect(validateTransition("draw", def({}), meta([{ key: "color", type: "color", label: "C" }]))).toContainEqual(
        expect.stringContaining("color"),
    );
});

test("rejects numeric default outside [min,max] (prototype Square Fill bug: 200 > 160)", () => {
    expect(validateTransition("draw", def({ n: 200 }), meta([number(40, 160, 10)]))).toContainEqual(
        expect.stringContaining("outside"),
    );
});

test("rejects numeric default not aligned to step", () => {
    expect(validateTransition("draw", def({ n: 0.93 }), meta([number(0.4, 2, 0.05)]))).toContainEqual(
        expect.stringContaining("step"),
    );
});

test("rejects inputMin above min, accepts it below", () => {
    expect(validateTransition("draw", def({ n: 80 }), meta([{ ...number(60, 320, 10), inputMin: 70 }]))).toContainEqual(
        expect.stringContaining("inputMin"),
    );
    expect(validateTransition("draw", def({ n: 80 }), meta([{ ...number(60, 320, 10), inputMin: 20 }]))).toEqual([]);
});

test("accepts float defaults aligned to a decimal step", () => {
    expect(validateTransition("draw", def({ n: 1.2 }), meta([number(0.4, 2, 0.05)]))).toEqual([]);
});

test("rejects select default not among options", () => {
    const select = { key: "axis", type: "select", label: "A", options: [{ label: "X", value: "x" }] } as const;

    expect(validateTransition("draw", def({ axis: "z" }), meta([select]))).toContainEqual(
        expect.stringContaining("axis"),
    );
});

test("rejects toggle default that is not boolean", () => {
    expect(
        validateTransition("draw", def({ t: "yes" }), meta([{ key: "t", type: "toggle", label: "T" }])),
    ).toContainEqual(expect.stringContaining("t"));
});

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

test("toJs strips types and keeps JSX", async () => {
    const js = await toJs(
        'import type { X } from "./x";\nconst a: number = 1;\nexport const C = (p: X) => <div/>;',
        "C.tsx",
    );

    expect(js).not.toContain(": number");
    expect(js).not.toContain("import type");
    expect(js).toContain("<div />");
});

describe("emitRegistry", () => {
    let outDir: string;
    let catalogFile: string;

    beforeAll(async () => {
        const dir = await mkdtemp(join(tmpdir(), "tmk-registry-"));
        outDir = join(dir, "r");
        catalogFile = join(dir, "generated", "catalog.ts");
        await emitRegistry({ outDir, catalogFile, baseUrl: "https://tmk.dev" });
    }, 60_000);

    const readItem = async (name: string) => JSON.parse(await readFile(join(outDir, `${name}.json`), "utf8"));

    test("writes TS and JS items for every transition plus runtime, webgl and index", async () => {
        const files = (await readdir(outDir)).sort();

        expect(files).toEqual(
            [
                "Circle-JS.json",
                "Circle-TS.json",
                "DiagonalWipe-JS.json",
                "DiagonalWipe-TS.json",
                "Draw-JS.json",
                "Draw-TS.json",
                "Ink-JS.json",
                "Ink-TS.json",
                "Liquid-JS.json",
                "Liquid-TS.json",
                "Melt-JS.json",
                "Melt-TS.json",
                "MultiLine-JS.json",
                "MultiLine-TS.json",
                "Pixels-JS.json",
                "Pixels-TS.json",
                "Slices-JS.json",
                "Slices-TS.json",
                "SquareFill-JS.json",
                "SquareFill-TS.json",
                "registry.json",
                "runtime-JS.json",
                "runtime-TS.json",
                "webgl-JS.json",
                "webgl-TS.json",
            ].sort(),
        );
    });

    test("transition items depend on the matching runtime item and on gsap", async () => {
        const item = await readItem("Draw-TS");

        expect(item.name).toBe("Draw-TS");
        expect(item.registryDependencies).toEqual(["https://tmk.dev/r/runtime-TS.json"]);
        expect(item.dependencies).toEqual(["gsap", "@gsap/react"]);
        expect(item.files[0].target).toBe("components/transmotionkit/transitions/Draw.tsx");
    });

    test("transition source imports the runtime relative to its installed location", async () => {
        const content: string = (await readItem("Draw-TS")).files[0].content;

        expect(content).toContain('from "../runtime/defineTransition"');
        expect(content).not.toContain("../../runtime");
    });

    test("runtime never ships the preview adapter and includes the Next adapter", async () => {
        const paths: string[] = (await readItem("runtime-TS")).files.map((f: { target: string }) => f.target);

        expect(paths.some((p) => p.includes("preview"))).toBe(false);
        expect(paths).toContain("components/transmotionkit/runtime/adapters/next.ts");
        expect(paths).toContain("components/transmotionkit/runtime/timelineTargets.ts");
        expect(paths).toContain("components/transmotionkit/runtime/overlayOrigin.ts");
    });

    test("JS items use .js/.jsx targets and contain no TypeScript syntax", async () => {
        for (const name of ["runtime-JS", "Draw-JS", "MultiLine-JS"]) {
            for (const file of (await readItem(name)).files as { target: string; content: string }[]) {
                expect(file.target).toMatch(/\.jsx?$/);
                const result = ts.transpileModule(file.content, {
                    fileName: file.target,
                    reportDiagnostics: true,
                    compilerOptions: { allowJs: true, jsx: ts.JsxEmit.Preserve },
                });
                expect(result.diagnostics, file.target).toEqual([]);
                expect(file.content, file.target).not.toMatch(/\bimport type\b|: (string|number|boolean)\b/);
            }
        }
    });

    test("writes webgl items with the three helper files", async () => {
        const item = await readItem("webgl-TS");

        expect(item.title).toBe("TransMotionKit WebGL");
        expect(item.files.map((f: { target: string }) => f.target)).toEqual([
            "components/transmotionkit/webgl/stage.ts",
            "components/transmotionkit/webgl/glsl.ts",
            "components/transmotionkit/webgl/shaderTransition.tsx",
        ]);
    });

    test("webgl items depend on the matching runtime item", async () => {
        for (const lang of ["TS", "JS"]) {
            expect((await readItem(`webgl-${lang}`)).registryDependencies).toEqual([
                `https://tmk.dev/r/runtime-${lang}.json`,
            ]);
        }
    });

    test("WebGL transitions depend on runtime and webgl; GSAP ones only on runtime", async () => {
        for (const lang of ["TS", "JS"]) {
            expect((await readItem(`Liquid-${lang}`)).registryDependencies).toEqual([
                `https://tmk.dev/r/runtime-${lang}.json`,
                `https://tmk.dev/r/webgl-${lang}.json`,
            ]);
            expect((await readItem(`MultiLine-${lang}`)).registryDependencies).toEqual([
                `https://tmk.dev/r/runtime-${lang}.json`,
            ]);
        }
    });

    test("WebGL transition source imports webgl relative to its installed location", async () => {
        const content: string = (await readItem("Liquid-TS")).files[0].content;

        expect(content).toContain('from "../webgl/shaderTransition"');
        expect(content).not.toContain("../../webgl");
    });

    test("webgl JS item compiles to .js/.jsx with no TypeScript syntax", async () => {
        const files: { target: string; content: string }[] = (await readItem("webgl-JS")).files;

        expect(files.map((f) => f.target)).toEqual([
            "components/transmotionkit/webgl/stage.js",
            "components/transmotionkit/webgl/glsl.js",
            "components/transmotionkit/webgl/shaderTransition.jsx",
        ]);
        for (const file of files) {
            const result = ts.transpileModule(file.content, {
                fileName: file.target,
                reportDiagnostics: true,
                compilerOptions: { allowJs: true, jsx: ts.JsxEmit.Preserve },
            });
            expect(result.diagnostics, file.target).toEqual([]);
            expect(file.content, file.target).not.toMatch(/\bimport type\b|: (string|number|boolean)\b/);
        }
    });

    test("every relative import of an installed item resolves to a file it installs", async () => {
        const items = (await readdir(outDir)).filter((file) => file !== "registry.json");

        for (const file of items) {
            const item = await readItem(file.replace(/\.json$/, ""));
            const dependencies = await Promise.all(
                (item.registryDependencies ?? []).map((url: string) => readItem(posix.basename(url, ".json"))),
            );
            const files: { target: string; content: string }[] = [item, ...dependencies].flatMap((e) => e.files);
            const targets = new Set(files.map((f) => f.target.replace(/\.[jt]sx?$/, "")));

            for (const { target, content } of item.files as { target: string; content: string }[]) {
                for (const { fileName } of ts.preProcessFile(content, true, true).importedFiles) {
                    if (!fileName.startsWith(".")) continue;
                    const resolved = posix.join(posix.dirname(target), fileName);
                    expect(targets.has(resolved), `${file}: ${target} imports ${fileName}`).toBe(true);
                }
            }
        }
    });

    test("writes a catalog module listing every transition", async () => {
        const catalog = await readFile(catalogFile, "utf8");

        expect(catalog).toContain('slug: "multi-line"');
        expect(catalog).toContain('import("@transmotionkit/transitions/transitions/multi-line/MultiLine")');
        expect(catalog).toContain("export const categories");
    });

    test("catalog carries engine and previewOptions", async () => {
        const catalog = await readFile(catalogFile, "utf8");

        expect(catalog).toContain('engine: "gsap"');
        expect(catalog).toContain("previewOptions: {}");
        expect(catalog).toContain('engine: "webgl"');
        expect(catalog).toContain('previewOptions: {"image":"/media/tk-cover.jpg"}');
    });
});
