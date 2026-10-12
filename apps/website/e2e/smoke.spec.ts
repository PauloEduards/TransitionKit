import { expect, test } from "@playwright/test";

const slugs = ["draw", "diagonal-wipe", "multi-line", "square-fill"];
const fixedOverlay = '[data-tmk-overlay="fixed"]';

test("every route renders", async ({ page }) => {
    const routes = ["/", "/transitions", "/get-started/installation", ...slugs.map((slug) => `/transitions/${slug}`)];

    for (const route of routes) {
        const response = await page.goto(route);
        expect(response?.status(), route).toBe(200);
        await expect(page.locator("h1"), route).toBeVisible();
    }
});

test("home CTA runs a real transition and leaves no overlay", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "Browse library" }).click();
    await expect(page.locator(fixedOverlay)).toHaveCount(1);

    await expect(page).toHaveURL(/\/transitions$/);
    await expect(page.locator(fixedOverlay)).toHaveCount(0, { timeout: 10_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Library" })).toBeVisible();
});

test("after a transition, focus moves to the new page's main landmark", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "Browse library" }).click();
    await expect(page.locator(fixedOverlay)).toHaveCount(0, { timeout: 10_000 });

    await expect(page.locator("main")).toBeFocused();
});

test("ctrl+click on a library card opens a new tab without the overlay", async ({ page, context }) => {
    await page.goto("/transitions");

    const [popup] = await Promise.all([
        context.waitForEvent("page"),
        page.getByRole("link", { name: /Multi Line/ }).first().click({ modifiers: ["Control"] }),
    ]);

    await expect(page.locator(fixedOverlay)).toHaveCount(0);
    await expect(page).toHaveURL(/\/transitions$/);
    await popup.close();
});

test("registry is served", async ({ request }) => {
    for (const name of ["registry", "runtime-TS", "runtime-JS", "Draw-TS", "Draw-JS"]) {
        const response = await request.get(`/r/${name}.json`);
        expect(response.ok(), name).toBe(true);
    }
});

test("unknown slug returns 404", async ({ page }) => {
    const response = await page.goto("/transitions/nope");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "This page doesn't exist." })).toBeVisible();
});

test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("previews stay paused until the visitor presses play", async ({ page }) => {
        await page.goto("/transitions");
        const previewOverlays = page.locator('[data-tmk-overlay="contained"]');

        await page.waitForTimeout(2500);
        await expect(previewOverlays).toHaveCount(0);

        await page.getByRole("button", { name: "Play previews" }).click();
        await expect(previewOverlays.first()).toBeAttached({ timeout: 5000 });
    });
});
