// @vitest-environment node
import { resolveBaseUrl } from "../scripts/registry/baseUrl";

test("uses NEXT_PUBLIC_SITE_URL without a trailing slash", () => {
    expect(resolveBaseUrl({ NEXT_PUBLIC_SITE_URL: "https://tmk.dev/" })).toBe("https://tmk.dev");
});

test("falls back to the Vercel production domain", () => {
    expect(resolveBaseUrl({ VERCEL: "1", VERCEL_PROJECT_PRODUCTION_URL: "tmk.vercel.app" })).toBe(
        "https://tmk.vercel.app",
    );
});

test("refuses to publish localhost from CI or Vercel", () => {
    expect(() => resolveBaseUrl({ CI: "1" })).toThrow(/NEXT_PUBLIC_SITE_URL/);
    expect(() => resolveBaseUrl({ VERCEL: "1" })).toThrow(/NEXT_PUBLIC_SITE_URL/);
});

test("defaults to localhost:3000 for local development", () => {
    expect(resolveBaseUrl({})).toBe("http://localhost:3000");
});
