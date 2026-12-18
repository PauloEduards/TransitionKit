import { expect, test } from "@playwright/test";

const localeCookie = async (context: import("@playwright/test").BrowserContext) =>
    (await context.cookies()).find((cookie) => cookie.name === "locale");

test("a pt-BR browser gets Portuguese without a cookie being set", async ({ browser }) => {
    const context = await browser.newContext({ locale: "pt-BR" });
    const page = await context.newPage();

    await page.goto("/transitions");

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("heading", { level: 1, name: "Biblioteca" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Português" })).toHaveAttribute("aria-pressed", "true");
    expect(await localeCookie(context)).toBeUndefined();

    await context.close();
});

test("clicking the Brazilian flag switches the language and keeps it after reload", async ({ page, context }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: "Português" }).click();

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("button", { name: "Português" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("link", { name: "Explorar biblioteca" })).toBeVisible();
    expect((await localeCookie(context))?.value).toBe("pt");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

    await page.getByRole("button", { name: "English" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("link", { name: "Browse library" })).toBeVisible();
});

test("switching language on a transition page keeps customized values", async ({ page }) => {
    await page.goto("/transitions/circle");
    const slider = page.getByRole("slider").first();
    await slider.fill("1.5");
    await expect(slider).toHaveValue("1.5");

    await page.getByRole("button", { name: "Português" }).click();

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.getByRole("heading", { level: 2, name: "Personalizar" })).toBeVisible();
    await expect(page.getByRole("slider").first()).toHaveValue("1.5");
});
