import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AnchorHTMLAttributes } from "react";

import { TransitionKitContext } from "../runtime/context";
import { TransitionLink } from "../runtime/TransitionLink";
import { TransitionRoot } from "../runtime/TransitionRoot";
import { createFakeAdapter, instantTransition, otherTransition } from "./fixtures";

vi.mock("next/link", () => ({
    default: ({ prefetch: _prefetch, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) => (
        <a {...props} />
    ),
}));

function renderLink(link: React.ReactNode) {
    const adapter = createFakeAdapter();
    render(
        <TransitionRoot adapter={adapter} transition={instantTransition}>
            {link}
        </TransitionRoot>,
    );
    return adapter;
}

const overlay = () => document.querySelector("[data-tmk-overlay]");

test("plain click prevents default and starts a transition", async () => {
    const adapter = renderLink(<TransitionLink href="/about">About</TransitionLink>);

    const notPrevented = fireEvent.click(screen.getByText("About"));

    expect(notPrevented).toBe(false);
    expect(overlay()).not.toBeNull();
    await waitFor(() => expect(adapter.navigated).toEqual(["/about"]));
});

test("ctrl+click does not prevent default and does not navigate", async () => {
    const adapter = renderLink(<TransitionLink href="/about">About</TransitionLink>);

    const notPrevented = fireEvent.click(screen.getByText("About"), { ctrlKey: true });

    expect(notPrevented).toBe(true);
    expect(overlay()).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(adapter.navigated).toEqual([]);
});

test("user onClick runs first and its preventDefault cancels the transition", () => {
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    renderLink(
        <TransitionLink href="/about" onClick={onClick}>
            About
        </TransitionLink>,
    );

    fireEvent.click(screen.getByText("About"));

    expect(onClick).toHaveBeenCalledOnce();
    expect(overlay()).toBeNull();
});

test("per-link transition overrides the provider default", () => {
    renderLink(
        <TransitionLink href="/about" transition={otherTransition}>
            About
        </TransitionLink>,
    );

    fireEvent.click(screen.getByText("About"));

    expect(screen.getByTestId("other-panel")).toBeTruthy();
    expect(screen.queryByTestId("panel")).toBeNull();
});

test("per-link options reach the transition View", () => {
    renderLink(
        <TransitionLink href="/about" options={{ color: "rgb(255, 0, 0)" }}>
            About
        </TransitionLink>,
    );

    fireEvent.click(screen.getByText("About"));

    expect(screen.getByTestId("panel").style.background).toBe("rgb(255, 0, 0)");
});

test("same-route link navigates natively without the overlay", () => {
    renderLink(<TransitionLink href={window.location.pathname}>Here</TransitionLink>);

    const notPrevented = fireEvent.click(screen.getByText("Here"));

    expect(notPrevented).toBe(true);
    expect(overlay()).toBeNull();
});

function renderWithNavigateSpy() {
    const navigate = vi.fn();
    render(
        <TransitionKitContext.Provider value={{ state: "idle", navigate, adapter: createFakeAdapter() }}>
            <TransitionLink href="/about">About</TransitionLink>
        </TransitionKitContext.Provider>,
    );
    return navigate;
}

test("pointer click passes the click position as the origin", () => {
    const navigate = renderWithNavigateSpy();

    fireEvent.click(screen.getByText("About"), { detail: 1, clientX: 30, clientY: 40 });

    expect(navigate).toHaveBeenCalledWith("/about", undefined, undefined, { x: 30, y: 40 });
});

test("keyboard activation passes no origin, so the transition starts at the center", async () => {
    const navigate = renderWithNavigateSpy();

    screen.getByText("About").focus();
    await userEvent.keyboard("{Enter}");

    expect(navigate).toHaveBeenCalledWith("/about", undefined, undefined, undefined);
});

afterEach(() => {
    act(() => {});
});
