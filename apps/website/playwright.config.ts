import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    retries: process.env.CI ? 1 : 0,
    use: {
        baseURL: `http://localhost:${PORT}`,
        trace: "retain-on-failure",
    },
    projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
    webServer: {
        command: `pnpm build && pnpm exec next start -p ${PORT}`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        timeout: 300_000,
        env: {
            REGISTRY_BASE_URL: `http://localhost:${PORT}`,
            NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
        },
    },
});
