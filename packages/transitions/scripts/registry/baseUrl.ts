type Env = Record<string, string | undefined>;

/**
 * Public URL baked into registry items (`registryDependencies`). One variable,
 * NEXT_PUBLIC_SITE_URL, drives both this and the install commands on the site
 * (apps/website/next.config.ts mirrors this resolution).
 */
export function resolveBaseUrl(env: Env): string {
    if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
    if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;

    if (env.CI || env.VERCEL) {
        throw new Error(
            "Set NEXT_PUBLIC_SITE_URL to the public site URL — otherwise every installed transition would fetch its runtime from localhost.",
        );
    }

    return "http://localhost:3000";
}
