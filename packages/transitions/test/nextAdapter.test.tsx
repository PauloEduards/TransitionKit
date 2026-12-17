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

function track(promise: Promise<void>) {
    const state = { resolved: false };
    void promise.then(() => {
        state.resolved = true;
    });
    return state;
}

test("waitForReady resolves when a redirect lands on a different pathname", async () => {
    const { result, rerender } = renderHook(() => useNextAdapter());
    const ready = track(result.current.waitForReady("/b"));

    nav.pathname = "/c";
    rerender();
    await nextFrames(3);

    expect(ready.resolved).toBe(true);
});

test("waitForReady resolves when the router adds a trailing slash", async () => {
    const { result, rerender } = renderHook(() => useNextAdapter());
    const ready = track(result.current.waitForReady("/about"));

    nav.pathname = "/about/";
    rerender();
    await nextFrames(3);

    expect(ready.resolved).toBe(true);
});

test("search-only change waits until the URL's search actually changes", async () => {
    window.history.replaceState(null, "", "/a");
    const { result } = renderHook(() => useNextAdapter());
    const ready = track(result.current.waitForReady("/a?tab=2"));

    await nextFrames(4);
    expect(ready.resolved).toBe(false);

    window.history.replaceState(null, "", "/a?tab=2");
    await nextFrames(4);
    expect(ready.resolved).toBe(true);
});

test("search polling gives up instead of running forever when the search never changes", () => {
    window.history.replaceState(null, "", "/a");
    const { result } = renderHook(() => useNextAdapter());
    let frames = 0;
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
        frames++;
        callback(0);
        return frames;
    });

    void result.current.waitForReady("/a?never=1");

    expect(frames).toBeLessThan(1000);
    raf.mockRestore();
});

test("currentHref returns the browser location", () => {
    const { result } = renderHook(() => useNextAdapter());

    expect(result.current.currentHref()).toBe(window.location.href);
});

test("next adapter does not import useSearchParams", () => {
    const file = resolve(__dirname, "../runtime/adapters/next.ts");

    expect(readFileSync(file, "utf8")).not.toMatch(/import[^;]*useSearchParams/);
});
