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

test("cover thickens the stroke to 30% of the larger viewport side", () => {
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
    const tween = cover.getChildren(true, true, false)[0] as gsap.core.Tween;

    expect(tween.vars.strokeWidth).toBeCloseTo(384);
});
