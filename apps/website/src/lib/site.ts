export const SITE = {
    name: "TransMotionKit",
    tagline: "Page transitions for creative devs.",
    description:
        "Copy-paste page transitions for Next.js. Pick one, tune every value, and install the source with the shadcn CLI.",
    // Resolved in next.config.ts: NEXT_PUBLIC_SITE_URL → Vercel production domain → localhost.
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    // TODO(before launch): replace with the real repository.
    github: "https://github.com/your-user/transmotionkit",
    registryNamespace: "@transmotionkit",
} as const;
