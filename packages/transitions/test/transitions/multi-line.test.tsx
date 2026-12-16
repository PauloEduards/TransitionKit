import { render } from "@testing-library/react";

import multiLine, { type MultiLineOptions } from "../../transitions/multi-line/MultiLine";
import { collectTargets, totalDuration } from "../budget";

function setup(overrides: Partial<MultiLineOptions> = {}) {
    const options = { ...multiLine.defaults, ...overrides } as Required<MultiLineOptions>;
    const { container } = render(
        <div>
            <multiLine.View options={options} width={1280} height={720} />
        </div>,
    );
    const root = container.firstElementChild as HTMLElement;
    const timelines = multiLine.build({ root, width: 1280, height: 720, origin: { x: 0, y: 0 }, direction: "forward" }, options);
    const vars = (tl: gsap.core.Timeline) =>
        (tl.getChildren(true, true, false) as gsap.core.Tween[]).map((t) => t.vars);

    return { root, timelines, coverVars: vars(timelines.cover), revealVars: vars(timelines.reveal) };
}

test("renders `quantity` bars cycling the 3 colors", () => {
    const { root } = setup({ quantity: 5, colors: ["red", "green", "blue"] });
    const bars = [...root.querySelectorAll<HTMLElement>(".tmk-line")];

    expect(bars).toHaveLength(5);
    expect(bars[3].style.background).toBe("red");
});

test("axis x animates xPercent, axis y animates yPercent", () => {
    expect(setup({ axis: "x" }).coverVars[0]).toHaveProperty("xPercent", 0);
    expect(setup({ axis: "y" }).coverVars[0]).toHaveProperty("yPercent", 0);
});

test("forward exits to the opposite side; returnTrip exits back to the start side", () => {
    expect(setup({ direction: "forward" }).revealVars[0].xPercent).toBe(100);
    expect(setup({ direction: "forward", returnTrip: true }).revealVars[0].xPercent).toBe(-100);
    expect(setup({ direction: "backward" }).revealVars[0].xPercent).toBe(-100);
});

test("stagger origin follows staggerFrom and exitFrom", () => {
    const { coverVars, revealVars } = setup({ staggerFrom: "center", exitFrom: "edges" });

    expect((coverVars[0].stagger as gsap.StaggerVars).from).toBe("center");
    expect((revealVars[0].stagger as gsap.StaggerVars).from).toBe("edges");
});

test("quantity 40 stays within the element budget", () => {
    expect(collectTargets(setup({ quantity: 40 }).timelines).size).toBeLessThanOrEqual(60);
});

test("each half lasts exactly `duration` regardless of quantity", () => {
    expect(totalDuration(setup({ quantity: 40, duration: 1 }).timelines)).toBeCloseTo(2);
});
