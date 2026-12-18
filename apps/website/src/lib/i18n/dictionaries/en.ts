/** English copy. The shape here is the contract every other dictionary follows. */
export const en = {
    meta: {
        tagline: "Page transitions for creative devs.",
        description:
            "Copy-paste page transitions for Next.js. Pick one, tune every value, and install the source with the shadcn CLI.",
    },
    nav: {
        mainLabel: "Main",
        language: "Language",
        homeLabel: (name: string) => `${name} home`,
        library: "Library",
        installation: "Installation",
        github: "GitHub",
    },
    footer: {
        label: "Footer",
        library: "Library",
        installation: "Installation",
        source: "Source on GitHub",
    },
};

export type Dictionary = typeof en;
