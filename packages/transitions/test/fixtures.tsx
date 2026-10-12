import gsap from "gsap";

import { defineTransition } from "../runtime/defineTransition";
import type { RouterAdapter } from "../runtime/types";

type FixtureOptions = { color?: string };

function makeFixture(testId: string, duration: number) {
    return defineTransition<FixtureOptions>({
        name: testId,
        defaults: { color: "#123456" },
        View: ({ options }) => (
            <div
                data-testid={testId}
                className="panel"
                style={{ position: "absolute", inset: 0, background: options.color }}
            />
        ),
        build: ({ root }) => {
            const panel = root.querySelector(".panel");
            const cover = gsap
                .timeline({ paused: true })
                .fromTo(panel, { xPercent: -100 }, { xPercent: 0, duration })
                .addLabel("covered");
            const reveal = gsap
                .timeline({ paused: true })
                .to(panel, { xPercent: 100, duration });

            return { cover, reveal };
        },
    });
}

export const instantTransition = makeFixture("panel", 0.01);
export const otherTransition = makeFixture("other-panel", 0.01);

export type FakeAdapter = RouterAdapter & {
    navigated: string[];
    ready: () => void;
};

export function createFakeAdapter(): FakeAdapter {
    let resolvers: Array<() => void> = [];

    return {
        navigated: [],
        navigate(href) {
            this.navigated.push(href);
        },
        waitForReady() {
            return new Promise<void>((resolve) => {
                resolvers.push(resolve);
            });
        },
        currentHref: () => "https://site.dev/",
        ready() {
            resolvers.forEach((resolve) => resolve());
            resolvers = [];
        },
    };
}

export const throwingTransition = defineTransition<FixtureOptions>({
    name: "throwing",
    defaults: { color: "#123456" },
    View: () => <div data-testid="throwing-panel" />,
    build: () => {
        throw new Error("build exploded");
    },
});
