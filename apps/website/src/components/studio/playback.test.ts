import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

let reduce = false;

beforeEach(() => {
    reduce = false;
    vi.resetModules();
    window.matchMedia = ((query: string) => ({
        matches: query.includes("reduce") ? reduce : false,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
});

// Fresh module per test: the playback choice is shared page-wide state.
const load = async () => (await import("./playback")).usePlayback;

test("previews play by default", async () => {
    const usePlayback = await load();
    const { result } = renderHook(() => usePlayback());

    expect(result.current.paused).toBe(false);
});

test("with reduced motion, previews start paused", async () => {
    reduce = true;
    const usePlayback = await load();
    const { result } = renderHook(() => usePlayback());

    expect(result.current.paused).toBe(true);
});

test("toggle pauses and resumes, and every preview shares the choice", async () => {
    const usePlayback = await load();
    const first = renderHook(() => usePlayback());
    const second = renderHook(() => usePlayback());

    act(() => first.result.current.toggle());
    expect(first.result.current.paused).toBe(true);
    expect(second.result.current.paused).toBe(true);

    act(() => second.result.current.toggle());
    expect(first.result.current.paused).toBe(false);
});

test("a reduced-motion user can still choose to play", async () => {
    reduce = true;
    const usePlayback = await load();
    const { result } = renderHook(() => usePlayback());

    act(() => result.current.toggle());

    expect(result.current.paused).toBe(false);
});
