import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import type { Locale } from "@/lib/i18n/config";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";

const refresh = vi.fn();

vi.mock("next/navigation", () => ({
    useRouter: () => ({ refresh }),
}));

function clearLocaleCookie() {
    document.cookie = "locale=; Path=/; Max-Age=0";
}

function renderWith(locale: Locale) {
    render(
        <LocaleProvider locale={locale}>
            <LanguageSwitcher />
        </LocaleProvider>,
    );
}

beforeEach(() => {
    refresh.mockClear();
    clearLocaleCookie();
});

afterEach(cleanup);

test("marks the current language as pressed", () => {
    renderWith("en");

    expect(screen.getByRole("button", { name: "English" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Português" }).getAttribute("aria-pressed")).toBe("false");
});

test("choosing Portuguese stores the cookie and refreshes", () => {
    renderWith("en");

    fireEvent.click(screen.getByRole("button", { name: "Português" }));

    expect(document.cookie).toContain("locale=pt");
    expect(refresh).toHaveBeenCalledTimes(1);
});

test("clicking the active language does nothing", () => {
    renderWith("pt");

    fireEvent.click(screen.getByRole("button", { name: "Português" }));

    expect(document.cookie).not.toContain("locale=");
    expect(refresh).not.toHaveBeenCalled();
});
