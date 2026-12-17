import { render } from "@testing-library/react";

import draw from "../../transitions/draw/Draw";

test("svg viewBox matches the real viewport (no stretching)", () => {
    const { container } = render(<draw.View options={draw.defaults} width={390} height={844} />);
    const svg = container.querySelector("svg") as SVGSVGElement;

    expect(svg.getAttribute("viewBox")).toBe("0 0 390 844");
    expect(svg.getAttribute("preserveAspectRatio")).not.toBe("none");
});

test("stroke path uses the configured color", () => {
    const { container } = render(
        <draw.View options={{ ...draw.defaults, color: "#ff0000" }} width={1280} height={720} />,
    );

    expect(container.querySelector("path")?.getAttribute("stroke")).toBe("#ff0000");
});

test("path is fitted to the viewport without scaling the stroke", () => {
    const { container } = render(<draw.View options={draw.defaults} width={390} height={844} />);
    const path = container.querySelector("path")!;

    expect(path.getAttribute("vector-effect")).toBeNull();
    expect(path.closest("g")).toBeNull();
    expect(path.getAttribute("d")).toMatch(/^M-?[0-9.]+ /);
});

function coverTweens() {
    const { container } = render(
        <div>
            <draw.View options={draw.defaults} width={1280} height={720} />
        </div>,
    );
    const root = container.firstElementChild as HTMLElement;
    const { cover } = draw.build(
        { root, width: 1280, height: 720, origin: { x: 0, y: 0 }, direction: "forward" },
        draw.defaults,
    );
    return { cover, tweens: cover.getChildren(true, true, false) as gsap.core.Tween[] };
}

test("cover draws and swells together to 25% of the larger viewport side", () => {
    const { tweens } = coverTweens();
    const vars = tweens[0].vars;

    expect(vars.strokeDashoffset).toBe(0);
    expect(vars.strokeWidth).toBeCloseTo(320);
});

test("cover lasts exactly `duration`", () => {
    expect(coverTweens().cover.duration()).toBeCloseTo(draw.defaults.duration);
});
