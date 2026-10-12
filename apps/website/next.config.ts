import path from "node:path";
import type { NextConfig } from "next";

// Mirrors packages/transitions/scripts/registry/baseUrl.ts so the install
// commands shown on the site match the URLs baked into the registry.
const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000");

const nextConfig: NextConfig = {
    turbopack: {
        root: path.resolve(__dirname, "../.."),
    },

    transpilePackages: ["@transmotionkit/transitions"],

    env: {
        NEXT_PUBLIC_SITE_URL: siteUrl,
    },
};

export default nextConfig;
