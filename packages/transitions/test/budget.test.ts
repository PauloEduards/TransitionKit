import gsap from "gsap";

import { collectTargets, findForbiddenProps, totalDuration } from "./budget";

function el() {
    return document.createElement("div");
}

test("collectTargets returns unique tween targets across both timelines", () => {
    const a = el();
    const b = el();
    const t = {
        cover: gsap.timeline({ paused: true }).to([a, b], { x: 10 }),
        reveal: gsap.timeline({ paused: true }).to(a, { x: 0 }),
    };

    expect(collectTargets(t).size).toBe(2);
});

test("totalDuration sums cover and reveal", () => {
    const a = el();
    const t = {
        cover: gsap.timeline({ paused: true }).to(a, { x: 10, duration: 1 }),
        reveal: gsap.timeline({ paused: true }).to(a, { x: 0, duration: 0.5 }),
    };

    expect(totalDuration(t)).toBeCloseTo(1.5);
});

test("findForbiddenProps flags layout props and strokeWidth over 100", () => {
    const a = el();
    const t = {
        cover: gsap
            .timeline({ paused: true })
            .to(a, { width: 10 })
            .to(a, { strokeWidth: 500 }),
        reveal: gsap
            .timeline({ paused: true })
            .to(a, { x: 1, strokeWidth: 40 }),
    };

    expect(findForbiddenProps(t).sort()).toEqual(["strokeWidth", "width"]);
});

test("collectTargets includes tweens nested inside child timelines", () => {
    const a = el();
    const child = gsap.timeline().to(a, { x: 5 });
    const t = {
        cover: gsap.timeline({ paused: true }).add(child),
        reveal: gsap.timeline({ paused: true }),
    };

    expect(collectTargets(t).has(a)).toBe(true);
});
