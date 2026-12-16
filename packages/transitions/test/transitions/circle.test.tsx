import { render } from "@testing-library/react";

import circle, { type CircleOptions } from "../../transitions/circle/Circle";

function setup(overrides: Partial<CircleOptions> = {}, width = 1280, height = 720) {
    const options = { ...circle.defaults, ...overrides } as Required<CircleOptions>;
    const { container } = render(
        <div>
            <circle.View options={options} width={width} height={height} />
        </div>,
    );
    const root = container.firstElementChild as HTMLElement;
    const timelines = circle.build({ root, width, height, origin: { x: 0, y: 0 }, direction: "forward" }, options);
    const tweens = (tl: gsap.core.Timeline) => tl.getChildren(true, true, false) as gsap.core.Tween[];

    return { root, timelines, cover: tweens(timelines.cover), reveal: tweens(timelines.reveal) };
}

test("renders one rimmed disk per color", () => {
    const { root } = setup({ colors: ["red", "green", "blue"], ringColor: "white" });
    const disks = [...root.querySelectorAll<HTMLElement>(".tmk-disk")];

    expect(disks).toHaveLength(3);
    expect(disks.map((disk) => disk.style.background)).toEqual(["red", "green", "blue"]);
    expect(disks[0].style.borderRadius).toBe("50%");
});

test("the inner circle of every disk covers the viewport corners", () => {
    for (const [w, h] of [[390, 844], [1280, 720], [3840, 1080]]) {
        const { root } = setup({}, w, h);
        const size = parseFloat(root.querySelector<HTMLElement>(".tmk-mask")!.style.width);
        const rim = parseFloat(root.querySelector<HTMLElement>(".tmk-disk")!.style.borderWidth);

        expect(size / 2 - rim, `${w}x${h}`).toBeGreaterThanOrEqual(Math.hypot(w, h) / 2);
    }
});

test("cover grows the disks from the center in color order", () => {
    const { cover, root } = setup();
    const disks = [...root.querySelectorAll(".tmk-disk")];

    expect(cover.map((tween) => tween.targets()[0])).toEqual(disks);
    expect(cover.every((tween) => tween.vars.scale === 1)).toBe(true);
    expect(cover[1].startTime()).toBeGreaterThan(cover[0].startTime());
});

test("reveal opens one circular mask through the stack of disks", () => {
    const { reveal, root } = setup();
    const mask = root.querySelector(".tmk-mask")!;

    expect(reveal).toHaveLength(1);
    expect(reveal[0].targets()).toEqual([mask]);
    expect(mask.querySelectorAll(".tmk-disk")).toHaveLength(3);
    expect(String(reveal[0].vars.clipPath)).toMatch(/^polygon\(evenodd, /);
});

test("the mask hole ends wide enough to clear every disk", () => {
    const { reveal, root } = setup();
    const size = parseFloat((root.querySelector(".tmk-mask") as HTMLElement).style.width);
    const xs = String(reveal[0].vars.clipPath)
        .match(/-?[\d.]+(?=px -?[\d.]+px)/g)!
        .map(Number);

    expect(Math.max(...xs) - size / 2).toBeGreaterThanOrEqual(size / 2);
});

test("each half lasts exactly `duration`", () => {
    const { timelines } = setup({ duration: 1.4 });

    expect(timelines.cover.duration()).toBeCloseTo(1.4);
    expect(timelines.reveal.duration()).toBeCloseTo(1.4);
});
