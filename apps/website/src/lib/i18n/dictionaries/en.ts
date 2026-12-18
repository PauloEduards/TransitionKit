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
    home: {
        titleBefore: "Page transitions for ",
        titleAccent: "creative",
        titleAfter: " devs.",
        intro: "Copy-paste transitions for Next.js. Tune every value here, then install the source with one command. It's yours to edit.",
        browse: "Browse library",
        star: "Star on GitHub",
        playing: "Playing",
        customizeThis: "Customize this one",
        libraryHeading: "From the library",
        libraryIntro: "Open one and the site takes you there with that same transition.",
        transitionsWord: "transitions",
        browseFull: "Browse the full library",
        installHeading: "Install the source you need",
        installIntro:
            "No package to keep updated. Each transition lands in your project as a readable file, with GSAP as its only dependency.",
        installGuide: "Read the installation guide",
        steps: [
            {
                title: "Install a transition",
                body: "One shadcn command copies the transition — in TypeScript or JavaScript — plus the small runtime the first time.",
            },
            {
                title: "Add the provider",
                body: "Wrap your app in TransitionProvider once, in app/layout.tsx, and pick the default transition.",
            },
            {
                title: "Swap your links",
                body: "Use TransitionLink where you use Link. Override the transition or its options per link.",
            },
        ],
    },
    notFound: {
        title: "This page doesn't exist.",
        body: "The link may be outdated. Every transition lives in the library.",
        cta: "Go to the library",
    },
    library: {
        title: "Library",
        metaDescription: "Every TransitionKit page transition, previewed live. Open one to customize it and copy the code.",
        intro: (count: number) =>
            `${count} page transitions, previewed live. Open one to tune its values and copy the code.`,
        all: "All",
        filterLabel: "Filter by category",
        search: "Search transitions",
        noResults: "No transitions match your search.",
        clearFilters: "Clear filters",
        sidebarLabel: "Transitions",
        sidebarNoMatch: (query: string) => `No transitions match “${query}”.`,
        moreIn: (category: string) => `More in ${category}`,
        more: "More transitions",
        allTransitions: "All transitions",
    },
    engine: {
        gsap: "Animated with HTML/SVG elements driven by GSAP. Lightweight, runs in every browser, easy to tweak in code.",
        webgl: "Drawn by the GPU in a WebGL shader. Allows organic effects like liquid and ink at a fixed cost per pixel. Needs WebGL2; falls back to a fade without it.",
    },
    studio: {
        viewLabel: "Transition view",
        preview: "Preview",
        code: "Code",
        reset: "Reset",
        play: "Play",
        playTitle: "Play this transition over the whole screen",
        customize: "Customize",
        playPreviews: "Play previews",
        pausePreviews: "Pause previews",
        mockHome: "Home",
        mockAbout: "About",
    },
    code: {
        language: "Language",
        install: "Install",
        installDescription: "Adds this transition and, the first time, the TransitionKit runtime to your project.",
        useIt: "Use it",
        useItDescription: "Reflects the options you changed in Customize.",
        wrapBefore: "Wrap your app in ",
        wrapAfter: " once — see ",
        installationLink: "Installation",
        source: "Source",
        sourceDescription: "The file you own after installing. Edit anything.",
        dependencies: "Dependencies",
    },
    copy: {
        copy: "Copy",
        copied: "Copied",
        failed: "Copy failed",
    },
    fields: {
        about: (label: string) => `About ${label}`,
        hex: (label: string) => `${label} hex value`,
        picker: (label: string) => `${label} picker`,
    },
};

export type Dictionary = typeof en;
