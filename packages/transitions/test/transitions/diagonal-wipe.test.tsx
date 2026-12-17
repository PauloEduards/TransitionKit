import { render } from "@testing-library/react";

import diagonalWipe from "../../transitions/diagonal-wipe/DiagonalWipe";

function renderView(options = diagonalWipe.defaults, width = 1280, height = 720) {
    const { container } = render(
        <div>
            <diagonalWipe.View options={options} width={width} height={height} />
        </div>,
    );
    return container.firstElementChild as HTMLElement;
}

test("renders exactly 3 bands inside a container rotated by the angle option", () => {
    const root = renderView({ ...diagonalWipe.defaults, angle: 30 });
    const stage = root.querySelector(".tmk-wipe-stage") as HTMLElement;

    expect(stage.querySelectorAll(".tmk-wipe-band")).toHaveLength(3);
    expect(stage.style.transform).toContain("rotate(30deg)");
});

test("bands use the three configured colors in order", () => {
    const root = renderView({ ...diagonalWipe.defaults, colors: ["red", "green", "blue"] });
    const colors = [...root.querySelectorAll<HTMLElement>(".tmk-wipe-band")].map((b) => b.style.background);

    expect(colors).toEqual(["red", "green", "blue"]);
});

test("the rotated stage is wide enough to cover the viewport diagonal", () => {
    const root = renderView(diagonalWipe.defaults, 390, 844);
    const stage = root.querySelector(".tmk-wipe-stage") as HTMLElement;

    expect(parseFloat(stage.style.width)).toBeGreaterThanOrEqual(Math.hypot(390, 844));
    expect(parseFloat(stage.style.height)).toBeGreaterThanOrEqual(Math.hypot(390, 844));
});

test("cover sweeps bands with xPercent and reveal clips the stage", () => {
    const root = renderView();
    const { cover, reveal } = diagonalWipe.build(
        { root, width: 1280, height: 720, origin: { x: 0, y: 0 }, direction: "forward" },
        diagonalWipe.defaults,
    );
    const coverVars = (cover.getChildren(true, true, false) as gsap.core.Tween[]).map((t) => t.vars);
    const revealVars = (reveal.getChildren(true, true, false) as gsap.core.Tween[]).map((t) => t.vars);

    expect(coverVars.every((vars) => vars.xPercent === 0)).toBe(true);
    expect(revealVars[0].clipPath).toBeDefined();
});
