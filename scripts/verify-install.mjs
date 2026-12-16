// End-to-end install check: a fresh Next.js app installs Draw (GSAP) and Liquid
// (WebGL) from the local registry with the shadcn CLI (TS and JS), wires the
// provider with Draw and a link with Liquid, and builds.
// Usage: pnpm verify:install
import { execSync, spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const PORT = 3100;
const BASE = `http://localhost:${PORT}`;
const ROOT = resolve(import.meta.dirname, "..");
const WEBSITE = join(ROOT, "apps", "website");
const env = { ...process.env, NEXT_PUBLIC_SITE_URL: BASE, CI: "1" };

const run = (command, cwd) => {
    console.log(`\n$ ${command}  (${cwd})`);
    execSync(command, { cwd, env, stdio: "inherit" });
};

async function waitForServer() {
    for (let i = 0; i < 60; i++) {
        try {
            if ((await fetch(`${BASE}/r/registry.json`)).ok) return;
        } catch {}
        await new Promise((r) => setTimeout(r, 1000));
    }
    throw new Error(`Registry server did not start on ${BASE}`);
}

function writeApp(dir, lang, srcDir) {
    const appRoot = srcDir ? join(dir, "src") : dir;
    const ext = lang === "TS" ? "tsx" : "jsx";
    const childrenType = lang === "TS" ? ": { children: React.ReactNode }" : "";
    const files = {
        [`app/layout.${ext}`]: `import { TransitionProvider } from "@/components/transmotionkit/runtime/TransitionProvider";
import draw from "@/components/transmotionkit/transitions/Draw";

export default function RootLayout({ children }${childrenType}) {
    return (
        <html lang="en">
            <body>
                <TransitionProvider transition={draw}>{children}</TransitionProvider>
            </body>
        </html>
    );
}
`,
        [`app/page.${ext}`]: `import { TransitionLink } from "@/components/transmotionkit/runtime/TransitionLink";
import liquid from "@/components/transmotionkit/transitions/Liquid";

export default function Home() {
    return (
        <main>
            <h1>Home</h1>
            <TransitionLink href="/about" options={{ color: "#ff0066" }}>About</TransitionLink>
            <TransitionLink href="/about" transition={liquid} options={{ colors: ["#ff0066", "#120f17"] }}>
                About with Liquid
            </TransitionLink>
        </main>
    );
}
`,
        [`app/about/page.${ext}`]: `import { TransitionLink } from "@/components/transmotionkit/runtime/TransitionLink";

export default function About() {
    return (
        <main>
            <h1>About</h1>
            <TransitionLink href="/">Home</TransitionLink>
        </main>
    );
}
`,
    };

    for (const [path, content] of Object.entries(files)) {
        mkdirSync(join(appRoot, path, ".."), { recursive: true });
        writeFileSync(join(appRoot, path), content);
    }
}

const work = mkdtempSync(join(tmpdir(), "tmk-install-"));
let server;
let failed = false;

try {
    run("pnpm --filter website build", ROOT);
    server = spawn("pnpm", ["exec", "next", "start", "-p", String(PORT)], { cwd: WEBSITE, env, shell: true, stdio: "ignore" });
    await waitForServer();

    const cases = [
        { lang: "TS", srcDir: false },
        { lang: "JS", srcDir: false },
        { lang: "TS", srcDir: true },
    ];

    for (const { lang, srcDir } of cases) {
        const name = `app-${lang.toLowerCase()}${srcDir ? "-src" : ""}`;
        const dir = join(work, name);
        const langFlag = lang === "TS" ? "--ts" : "--js";

        run(
            `pnpm create next-app@16.3.2 ${name} ${langFlag} --app --tailwind --eslint ${srcDir ? "--src-dir" : "--no-src-dir"} --import-alias "@/*" --use-pnpm --yes --disable-git`,
            work,
        );
        run("npx shadcn@latest init -d -y", dir);
        run(`npx shadcn@latest add ${BASE}/r/Draw-${lang}.json -y`, dir);
        run(`npx shadcn@latest add ${BASE}/r/Liquid-${lang}.json -y`, dir);
        writeApp(dir, lang, srcDir);
        run("pnpm build", dir);
        console.log(`\n✔ ${name} install builds`);
    }
} catch (error) {
    failed = true;
    console.error(`\n✘ verify-install failed: ${error.message}`);
    console.error(`  Workspace kept for inspection: ${work}`);
} finally {
    if (server) {
        if (process.platform === "win32") {
            try {
                execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: "ignore" });
            } catch {}
        } else {
            server.kill();
        }
    }
    if (!failed) rmSync(work, { recursive: true, force: true });
}

process.exit(failed ? 1 : 0);
