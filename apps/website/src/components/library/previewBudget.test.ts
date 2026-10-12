import { expect, test, vi } from "vitest";

import { createPreviewBudget } from "./previewBudget";

test("grants at most 3 concurrent previews", () => {
    const budget = createPreviewBudget(3);

    expect(["a", "b", "c", "d"].map((id) => budget.request(id))).toEqual([true, true, true, false]);
    expect(budget.active()).toEqual(["a", "b", "c"]);
});

test("releasing a slot lets the next request through", () => {
    const budget = createPreviewBudget(3);
    ["a", "b", "c", "d"].forEach((id) => budget.request(id));

    budget.release("a");

    expect(budget.request("d")).toBe(true);
    expect(budget.active()).toEqual(["b", "c", "d"]);
});

test("waiting requests are promoted in FIFO order and listeners are notified", () => {
    const budget = createPreviewBudget(1);
    const listener = vi.fn();
    budget.subscribe(listener);
    ["a", "b", "c"].forEach((id) => budget.request(id));

    budget.release("a");

    expect(budget.active()).toEqual(["b"]);
    expect(listener).toHaveBeenCalled();
});

test("releasing a waiting id removes it from the queue", () => {
    const budget = createPreviewBudget(1);
    ["a", "b", "c"].forEach((id) => budget.request(id));

    budget.release("b");
    budget.release("a");

    expect(budget.active()).toEqual(["c"]);
});

test("requesting twice does not take a second slot", () => {
    const budget = createPreviewBudget(2);

    budget.request("a");
    budget.request("a");

    expect(budget.request("b")).toBe(true);
});
