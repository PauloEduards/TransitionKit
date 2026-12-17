import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import gsap from "gsap";

import { useTransitionKit, type TransitionState } from "../runtime/context";
import { TransitionRoot } from "../runtime/TransitionRoot";
import type { AnyTransition, TransitionContext } from "../runtime/types";
import { createFakeAdapter, instantTransition, throwingTransition, type FakeAdapter } from "./fixtures";
import { reducedMotion } from "./setup";

function Trigger({ href = "/about", origin }: { href?: string; origin?: { x: number; y: number } }) {
    const { navigate } = useTransitionKit();

    return (
        <button type="button" onClick={() => navigate(href, undefined, undefined, origin)}>
            go
        </button>
    );
}

function setup(props: Partial<React.ComponentProps<typeof TransitionRoot>> = {}) {
    const adapter: FakeAdapter = createFakeAdapter();
    const states: TransitionState[] = [];
    const utils = render(
        <TransitionRoot
            adapter={adapter}
            transition={instantTransition}
            onStateChange={(state) => states.push(state)}
            {...props}
        >
            <main>content</main>
            <Trigger />
        </TransitionRoot>,
    );

    return { adapter, states, ...utils };
}

const overlay = () => document.querySelector("[data-tmk-overlay]");

test("runs covering → navigating → revealing → idle and calls adapter.navigate once", async () => {
    const { adapter, states } = setup();

    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));
    expect(adapter.navigated).toEqual(["/about"]);

    act(() => adapter.ready());
    await waitFor(() => expect(states.at(-1)).toBe("idle"));
    expect(states).toEqual(["covering", "navigating", "revealing", "idle"]);
});

test("removes the overlay from the DOM after idle", async () => {
    const { adapter, states } = setup();

    await userEvent.click(screen.getByText("go"));
    expect(screen.getByTestId("panel")).toBeTruthy();
    expect(overlay()?.getAttribute("data-tmk-overlay")).toBe("fixed");
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));

    act(() => adapter.ready());
    await waitFor(() => expect(states.at(-1)).toBe("idle"));
    expect(overlay()).toBeNull();
});

test("ignores navigate while not idle (double click)", async () => {
    const { adapter, states } = setup();

    await userEvent.click(screen.getByText("go"));
    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));

    expect(adapter.navigated).toEqual(["/about"]);
});

test("reveals after readyTimeout when the route never becomes ready", async () => {
    const { states } = setup({ readyTimeout: 50 });

    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(states.at(-1)).toBe("idle"), { timeout: 1000 });
    expect(overlay()).toBeNull();
});

test("reducedMotion 'none' navigates without mounting the overlay", async () => {
    reducedMotion.matches = true;
    const { adapter, states } = setup({ reducedMotion: "none" });

    await userEvent.click(screen.getByText("go"));

    expect(adapter.navigated).toEqual(["/about"]);
    expect(overlay()).toBeNull();
    expect(states).toEqual([]);
});

test("reducedMotion 'fade' mounts a solid panel instead of the transition View", async () => {
    reducedMotion.matches = true;
    const { adapter, states } = setup();

    await userEvent.click(screen.getByText("go"));

    expect(overlay()).not.toBeNull();
    expect(document.querySelector("[data-tmk-fade]")).not.toBeNull();
    expect(screen.queryByTestId("panel")).toBeNull();

    await waitFor(() => expect(states.at(-1)).toBe("navigating"));
    act(() => adapter.ready());
    await waitFor(() => expect(states.at(-1)).toBe("idle"));
});

test("popstate while covering cancels: overlay removed, state idle", async () => {
    const { states } = setup();

    await userEvent.click(screen.getByText("go"));
    act(() => {
        window.dispatchEvent(new PopStateEvent("popstate"));
    });

    await waitFor(() => expect(states.at(-1)).toBe("idle"));
    expect(overlay()).toBeNull();
});

test("a cancelled transition never resumes when its route becomes ready later", async () => {
    const { adapter, states } = setup();

    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));
    act(() => {
        window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await waitFor(() => expect(states.at(-1)).toBe("idle"));

    act(() => adapter.ready());
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(states.at(-1)).toBe("idle");
    expect(states).not.toContain("revealing");
});

test("unmounting mid-transition leaves no overlay and logs no errors", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { states, unmount } = setup();

    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));
    unmount();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(overlay()).toBeNull();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
});

test("non-contained: after reveal, focus is on <main> and aria-live announces document.title", async () => {
    const { adapter, states } = setup();

    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));
    document.title = "About · Site";
    act(() => adapter.ready());
    await waitFor(() => expect(states.at(-1)).toBe("idle"));

    expect(document.activeElement).toBe(screen.getByRole("main"));
    expect(document.querySelector("[aria-live='polite']")?.textContent).toBe("About · Site");
});

test("contained: overlay is absolutely positioned and focus is not moved", async () => {
    const { adapter, states } = setup({ contained: true });

    await userEvent.click(screen.getByText("go"));
    expect((overlay() as HTMLElement).style.position).toBe("absolute");
    expect(overlay()?.getAttribute("data-tmk-overlay")).toBe("contained");
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));
    act(() => adapter.ready());
    await waitFor(() => expect(states.at(-1)).toBe("idle"));

    expect(document.activeElement).not.toBe(screen.getByRole("main"));
    expect(document.querySelector("[aria-live]")).toBeNull();
});

test("animateOnBack: popstate mounts overlay already covered and only plays reveal", async () => {
    const { adapter, states } = setup({ animateOnBack: true });

    act(() => {
        window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await waitFor(() => expect(overlay()).not.toBeNull());

    act(() => adapter.ready());
    await waitFor(() => expect(states.at(-1)).toBe("idle"));

    expect(adapter.navigated).toEqual([]);
    expect(states).not.toContain("covering");
    expect(states).toEqual(["navigating", "revealing", "idle"]);
});

/** `instantTransition` that keeps every context handed to `build`. */
function recordingTransition() {
    const contexts: TransitionContext[] = [];
    const definition: AnyTransition = {
        ...instantTransition,
        build: (ctx, options) => {
            contexts.push(ctx);
            return instantTransition.build(ctx, options as never);
        },
    };

    return { contexts, definition };
}

test("build receives direction 'forward' and the click origin for a normal navigation", async () => {
    const { contexts, definition } = recordingTransition();
    render(
        <TransitionRoot adapter={createFakeAdapter()} transition={definition}>
            <Trigger origin={{ x: 10, y: 20 }} />
        </TransitionRoot>,
    );

    await userEvent.click(screen.getByText("go"));

    expect(contexts[0].direction).toBe("forward");
    expect(contexts[0].origin).toEqual({ x: 10, y: 20 });
});

test("contained: build receives the click origin relative to the overlay", async () => {
    const rect = vi
        .spyOn(Element.prototype, "getBoundingClientRect")
        .mockReturnValue(new DOMRect(100, 40, 400, 200));
    const { contexts, definition } = recordingTransition();
    render(
        <TransitionRoot adapter={createFakeAdapter()} transition={definition} contained>
            <Trigger origin={{ x: 150, y: 90 }} />
        </TransitionRoot>,
    );

    await userEvent.click(screen.getByText("go"));

    expect(contexts[0].origin).toEqual({ x: 50, y: 50 });
    rect.mockRestore();
});

test("build receives direction 'back' and the center origin on animated popstate", async () => {
    const { contexts, definition } = recordingTransition();
    setup({ transition: definition, animateOnBack: true });

    act(() => {
        window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await waitFor(() => expect(contexts).toHaveLength(1));

    expect(contexts[0].direction).toBe("back");
    expect(contexts[0].origin).toEqual({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
});

const unsupportedTransition: AnyTransition = { ...instantTransition, supported: () => false };

test("an unsupported transition plays the fade panel instead of its View", async () => {
    const { adapter, states } = setup({ transition: unsupportedTransition });

    await userEvent.click(screen.getByText("go"));

    expect(document.querySelector("[data-tmk-fade]")).not.toBeNull();
    expect(screen.queryByTestId("panel")).toBeNull();

    await waitFor(() => expect(states.at(-1)).toBe("navigating"));
    act(() => adapter.ready());
    await waitFor(() => expect(states.at(-1)).toBe("idle"));
    expect(adapter.navigated).toEqual(["/about"]);
});

test("reducedMotion 'none' navigates instantly even when the transition is unsupported", async () => {
    reducedMotion.matches = true;
    const { adapter, states } = setup({ transition: unsupportedTransition, reducedMotion: "none" });

    await userEvent.click(screen.getByText("go"));

    expect(adapter.navigated).toEqual(["/about"]);
    expect(overlay()).toBeNull();
    expect(states).toEqual([]);
});

test("an unsupported transition still fades with reducedMotion 'none' without the OS preference", async () => {
    setup({ transition: unsupportedTransition, reducedMotion: "none" });

    await userEvent.click(screen.getByText("go"));

    expect(document.querySelector("[data-tmk-fade]")).not.toBeNull();
    expect(screen.queryByTestId("panel")).toBeNull();
});

test("fade uses coverColor when the transition defines it", async () => {
    reducedMotion.matches = true;
    const coverColor = vi.fn(() => "#abcdef");
    setup({ transition: { ...instantTransition, coverColor } });

    await userEvent.click(screen.getByText("go"));

    const fade = document.querySelector("[data-tmk-fade]") as HTMLElement;
    expect(fade.style.background).toBe("rgb(171, 205, 239)");
    expect(coverColor).toHaveBeenCalledWith({ color: "#123456" });
});

test("animated popstate with an unsupported transition mounts no overlay", () => {
    const { adapter, states } = setup({ transition: unsupportedTransition, animateOnBack: true });

    act(() => {
        window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(overlay()).toBeNull();
    expect(states).toEqual([]);
    expect(adapter.navigated).toEqual([]);
});

test("timelines that tween only plain objects raise no GSAP target warning", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const proxyTransition: AnyTransition = {
        ...instantTransition,
        build: () => {
            const proxy = { progress: 0 };
            const cover = gsap
                .timeline({ paused: true })
                .to(proxy, { progress: 1, duration: 0.01 })
                .addLabel("covered");
            const reveal = gsap.timeline({ paused: true }).to(proxy, { progress: 0, duration: 0.01 });

            return { cover, reveal };
        },
    };
    const { adapter, states } = setup({ transition: proxyTransition });

    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));
    act(() => adapter.ready());
    await waitFor(() => expect(states.at(-1)).toBe("idle"));

    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
});

test("useTransitionKit throws outside a root", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Trigger />)).toThrow(
        "useTransitionKit must be used inside <TransitionProvider> or <TransitionRoot>.",
    );
    errors.mockRestore();
});

describe("failure containment", () => {
    test("a build() that throws falls back to plain navigation and clears the overlay", async () => {
        const errors = vi.spyOn(console, "error").mockImplementation(() => {});
        const { adapter, states } = setup({ transition: throwingTransition });

        await userEvent.click(screen.getByText("go"));

        await waitFor(() => expect(states.at(-1)).toBe("idle"));
        expect(overlay()).toBeNull();
        expect(adapter.navigated).toEqual(["/about"]);
        expect(errors).toHaveBeenCalled();
        errors.mockRestore();
    });

    test("a rejected waitForReady clears the overlay instead of blocking the page", async () => {
        const errors = vi.spyOn(console, "error").mockImplementation(() => {});
        const adapter = createFakeAdapter();
        adapter.waitForReady = () => Promise.reject(new Error("router exploded"));
        const states: TransitionState[] = [];
        render(
            <TransitionRoot adapter={adapter} transition={instantTransition} onStateChange={(s) => states.push(s)}>
                <Trigger />
            </TransitionRoot>,
        );

        await userEvent.click(screen.getByText("go"));

        await waitFor(() => expect(states.at(-1)).toBe("idle"));
        expect(overlay()).toBeNull();
        expect(adapter.navigated).toEqual(["/about"]);
        errors.mockRestore();
    });
});

test("scrolls to the top instantly under the cover, even with CSS smooth scrolling", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { states } = setup();

    await userEvent.click(screen.getByText("go"));
    await waitFor(() => expect(states.at(-1)).toBe("navigating"));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
    scrollTo.mockRestore();
});
