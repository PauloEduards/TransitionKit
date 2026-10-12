import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, renderHook } from "@testing-library/react";

import { useNextAdapter } from "../runtime/adapters/next";

const nav = vi.hoisted(() => ({
    pathname: "/a",
    push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: nav.push }),
    usePathname: () => nav.pathname,
}));

function nextFrames(count: number) {
    return act(async () => {
        for (let i = 0; i < count; i++) {
            await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
        }
    });
}

beforeEach(() => {
    nav.pathname = "/a";
    nav.push.mockClear();
});

test("navigate pushes the href through the Next router", () => {
    const { result } = renderHook(() => useNextAdapter());

    result.current.navigate("/b");

    expect(nav.push).toHaveBeenCalledWith("/b");
});

test("waitForReady resolves only after pathname changes and two frames", async () => {
    const { result, rerender } = renderHook(() => useNextAdapter());
    let resolved = false;

    void result.current.waitForReady("/b").then(() => {
        resolved = true;
    });
    await nextFrames(3);
    expect(resolved).toBe(false);

    nav.pathname = "/b";
    rerender();
    await nextFrames(1);
    expect(resolved).toBe(false);

    await nextFrames(2);
    expect(resolved).toBe(true);
});

test("currentHref returns the browser location", () => {
    const { result } = renderHook(() => useNextAdapter());

    expect(result.current.currentHref()).toBe(window.location.href);
});

test("next adapter does not import useSearchParams", () => {
    const file = resolve(__dirname, "../runtime/adapters/next.ts");

    expect(readFileSync(file, "utf8")).not.toMatch(/import[^;]*useSearchParams/);
});
