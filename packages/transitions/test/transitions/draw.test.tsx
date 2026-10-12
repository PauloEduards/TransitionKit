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

test("stroke keeps a uniform width under non-uniform viewport scaling", () => {
    const { container } = render(<draw.View options={draw.defaults} width={390} height={844} />);

    expect(container.querySelector("path")?.getAttribute("vector-effect")).toBe("non-scaling-stroke");
});

function coverTweens() {
    const { container } = render(
        <div>
            <draw.View options={draw.defaults} width={1280} height={720} />
        </div>,
    );
    const root = container.firstElementChild as HTMLElement;
    const { cover } = draw.build(
        { root, width: 1280, height: 720, origin: { x: 0, y: 0 } },
        draw.defaults,
    );
    return { cover, tweens: cover.getChildren(true, true, false) as gsap.core.Tween[] };
}

test("cover draws a thin line first, then thickens to 30% of the larger viewport side", () => {
    const { tweens } = coverTweens();
    const first = tweens[0].vars;
    const last = tweens.at(-1)!.vars;

    expect(first.strokeDashoffset).toBe(0);
    expect(Number(first.strokeWidth)).toBeLessThanOrEqual(720 * 0.1);
    expect(last.strokeWidth).toBeCloseTo(384);
});

test("cover lasts exactly `duration`", () => {
    expect(coverTweens().cover.duration()).toBeCloseTo(draw.defaults.duration);
});
