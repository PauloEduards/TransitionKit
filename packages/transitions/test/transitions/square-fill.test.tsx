import { render } from "@testing-library/react";

import squareFill, { MAX_CELLS, gridFor, type SquareFillOptions } from "../../transitions/square-fill/SquareFill";

function setup(overrides: Partial<SquareFillOptions> = {}, width = 1280, height = 720) {
    const options = { ...squareFill.defaults, ...overrides } as Required<SquareFillOptions>;
    const { container } = render(
        <div>
            <squareFill.View options={options} width={width} height={height} />
        </div>,
    );
    const root = container.firstElementChild as HTMLElement;
    const timelines = squareFill.build({ root, width, height, origin: { x: 0, y: 0 }, direction: "forward" }, options);
    const firstVars = (tl: gsap.core.Timeline) =>
        (tl.getChildren(true, true, false)[0] as gsap.core.Tween).vars;

    return { root, cover: firstVars(timelines.cover), reveal: firstVars(timelines.reveal) };
}

test("gridFor never yields more than MAX_CELLS cells and always covers the viewport", () => {
    for (const [w, h] of [[390, 844], [1280, 720], [1920, 1080], [2560, 1440], [3840, 1080]]) {
        for (const s of [20, 40, 160, 320]) {
            const g = gridFor(w, h, s);

            expect(g.rows * g.cols, `${w}x${h}@${s}`).toBeLessThanOrEqual(MAX_CELLS);
            expect(g.cols * g.size).toBeGreaterThanOrEqual(w);
            expect(g.rows * g.size).toBeGreaterThanOrEqual(h);
        }
    }
});

test("gridFor keeps the requested size when it already fits the budget", () => {
    expect(gridFor(1280, 720, 320).size).toBe(320);
});

test("20px squares fit a 1280×720 viewport and smaller", () => {
    expect(gridFor(1280, 720, 20)).toEqual({ size: 20, rows: 36, cols: 64 });
    expect(gridFor(390, 844, 20).size).toBe(20);
});

test("renders rows × cols cells in the configured color", () => {
    const { root } = setup({ color: "red" });
    const { rows, cols } = gridFor(1280, 720, squareFill.defaults.squareSize);
    const cells = root.querySelectorAll<HTMLElement>(".tmk-square");

    expect(cells).toHaveLength(rows * cols);
    expect(cells[0].style.background).toBe("red");
});

test("cover uses grid stagger from the configured origin", () => {
    const { rows, cols } = gridFor(1280, 720, squareFill.defaults.squareSize);
    const stagger = setup({ from: "center" }).cover.stagger as gsap.StaggerVars;

    expect(stagger.grid).toEqual([rows, cols]);
    expect(stagger.from).toBe("center");
});

test("exitMode reverse mirrors start↔end; same keeps the origin", () => {
    const exit = (o: Partial<SquareFillOptions>) => (setup(o).reveal.stagger as gsap.StaggerVars).from;

    expect(exit({ from: "start", exitMode: "reverse" })).toBe("end");
    expect(exit({ from: "end", exitMode: "reverse" })).toBe("start");
    expect(exit({ from: "center", exitMode: "reverse" })).toBe("center");
    expect(exit({ from: "start", exitMode: "same" })).toBe("start");
});
