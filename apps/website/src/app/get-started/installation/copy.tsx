import type { ReactNode } from "react";
import { TransitionLink } from "@transmotionkit/transitions/runtime/TransitionLink";

import type { Locale } from "@/lib/i18n/config";

export const sectionIds = [
    "requirements",
    "install",
    "provider",
    "links",
    "options",
    "performance",
    "webgl",
    "manual",
] as const;

export type SectionId = (typeof sectionIds)[number];

export type ProviderProp = "transition" | "options" | "animateOnBack" | "reducedMotion" | "readyTimeout";

/** Prose of the installation guide. Code samples, commands and prop names live in the page and never change. */
export type InstallationCopy = {
    metaDescription: string;
    title: string;
    intro: string;
    onThisPage: string;
    sectionTitles: Record<SectionId, string>;
    requirements: ReactNode;
    install: { before: ReactNode; after: ReactNode };
    provider: ReactNode;
    links: ReactNode;
    table: { prop: string; default: string; description: string };
    providerOptions: Record<ProviderProp, string>;
    performance: ReactNode;
    webgl: ReactNode;
    manual: ReactNode;
};

const libraryLink = (label: string) => (
    <TransitionLink href="/transitions" className="text-accent underline-offset-4 hover:underline">
        {label}
    </TransitionLink>
);

const fileLink = (name: string) => (
    <a href={`/r/${name}`} className="text-accent underline-offset-4 hover:underline">
        {name}
    </a>
);

const en: InstallationCopy = {
    metaDescription: "Add TransitionKit to a Next.js App Router project with the shadcn CLI.",
    title: "Installation",
    intro: "Add TransitionKit to a Next.js App Router project.",
    onThisPage: "On this page",
    sectionTitles: {
        requirements: "Requirements",
        install: "Install a transition",
        provider: "Add the provider",
        links: "Use links",
        options: "Provider options",
        performance: "Performance",
        webgl: "WebGL transitions",
        manual: "Manual installation",
    },
    requirements: (
        <ul className="list-disc space-y-0.5 pl-5">
            <li>Next.js with the App Router</li>
            <li>React 19</li>
            <li>
                <code>gsap</code> and <code>@gsap/react</code>, installed by the CLI
            </li>
        </ul>
    ),
    install: {
        before: (
            <p>
                Run the command for any transition in the {libraryLink("library")}. Use <code>-JS</code> instead of{" "}
                <code>-TS</code> for JavaScript.
            </p>
        ),
        after: (
            <p>
                The first install also adds the runtime to <code>components/transitionkit/runtime</code>.
            </p>
        ),
    },
    provider: (
        <p>
            Wrap your app once in <code>app/layout.tsx</code>.
        </p>
    ),
    links: (
        <p>
            Use <code>TransitionLink</code> in place of <code>Link</code>. Modified clicks, new tabs and external URLs
            behave as usual.
        </p>
    ),
    table: { prop: "Prop", default: "Default", description: "Description" },
    providerOptions: {
        transition: "Default transition.",
        options: "Options for the default transition.",
        animateOnBack: "Also animate browser back and forward.",
        reducedMotion: 'Behavior with reduced motion: "fade" or "none".',
        readyTimeout: "Max wait for the next page, in ms.",
    },
    performance: (
        <ul className="list-disc space-y-0.5 pl-5">
            <li>No elements, timers or listeners outside a transition.</li>
            <li>GSAP transitions animate up to 60 elements and no layout properties.</li>
            <li>
                Square Fill allows up to 2,500 cells. A higher <code>quantity</code> or smaller <code>squareSize</code>{" "}
                costs more on low-end phones.
            </li>
            <li>WebGL transitions render only while running, at up to 2× pixel ratio and 2.1M pixels per frame.</li>
        </ul>
    ),
    webgl: (
        <ul className="list-disc space-y-0.5 pl-5">
            <li>Require WebGL2. Without it they fall back to a fade.</li>
            <li>If the CLI asks to overwrite runtime files, accept.</li>
            <li>
                With <code>fill: &quot;image&quot;</code>, serve the image from your origin or with CORS. If it fails to
                load, the transition uses its colors.
            </li>
        </ul>
    ),
    manual: (
        <>
            <p>
                Copy the source from a transition&apos;s Code tab into <code>components/transitionkit/transitions</code>,
                copy the runtime files, and install <code>gsap</code> and <code>@gsap/react</code>.
            </p>
            <p>
                WebGL transitions also need <code>stage.ts</code>, <code>glsl.ts</code> and{" "}
                <code>shaderTransition.tsx</code> in <code>components/transitionkit/webgl</code>.
            </p>
            <p>
                Shared files: {fileLink("runtime-TS.json")}, {fileLink("webgl-TS.json")}. Use the <code>-JS</code>{" "}
                files for JavaScript.
            </p>
        </>
    ),
};

const pt: InstallationCopy = {
    metaDescription: "Adicione o TransitionKit a um projeto Next.js com App Router usando a CLI do shadcn.",
    title: "Instalação",
    intro: "Adicione o TransitionKit a um projeto Next.js com App Router.",
    onThisPage: "Nesta página",
    sectionTitles: {
        requirements: "Requisitos",
        install: "Instale uma transição",
        provider: "Adicione o provider",
        links: "Use os links",
        options: "Opções do provider",
        performance: "Desempenho",
        webgl: "Transições WebGL",
        manual: "Instalação manual",
    },
    requirements: (
        <ul className="list-disc space-y-0.5 pl-5">
            <li>Next.js com o App Router</li>
            <li>React 19</li>
            <li>
                <code>gsap</code> e <code>@gsap/react</code>, instalados pela CLI
            </li>
        </ul>
    ),
    install: {
        before: (
            <p>
                Rode o comando de qualquer transição da {libraryLink("biblioteca")}. Use <code>-JS</code> no lugar de{" "}
                <code>-TS</code> para JavaScript.
            </p>
        ),
        after: (
            <p>
                A primeira instalação também adiciona o runtime em <code>components/transitionkit/runtime</code>.
            </p>
        ),
    },
    provider: (
        <p>
            Envolva seu app uma vez em <code>app/layout.tsx</code>.
        </p>
    ),
    links: (
        <p>
            Use <code>TransitionLink</code> no lugar de <code>Link</code>. Cliques com modificador, novas abas e URLs
            externas funcionam normalmente.
        </p>
    ),
    table: { prop: "Prop", default: "Padrão", description: "Descrição" },
    providerOptions: {
        transition: "Transição padrão.",
        options: "Opções da transição padrão.",
        animateOnBack: "Anima também o voltar e avançar do navegador.",
        reducedMotion: 'Comportamento com movimento reduzido: "fade" ou "none".',
        readyTimeout: "Espera máxima pela próxima página, em ms.",
    },
    performance: (
        <ul className="list-disc space-y-0.5 pl-5">
            <li>Nenhum elemento, timer ou listener fora de uma transição.</li>
            <li>Transições GSAP animam até 60 elementos e nenhuma propriedade de layout.</li>
            <li>
                O Square Fill permite até 2.500 células. Um <code>quantity</code> maior ou um <code>squareSize</code>{" "}
                menor custa mais em celulares fracos.
            </li>
            <li>Transições WebGL só renderizam enquanto rodam, com densidade até 2× e 2,1M pixels por quadro.</li>
        </ul>
    ),
    webgl: (
        <ul className="list-disc space-y-0.5 pl-5">
            <li>Requerem WebGL2. Sem ele, viram um fade.</li>
            <li>Se a CLI pedir para sobrescrever arquivos do runtime, aceite.</li>
            <li>
                Com <code>fill: &quot;image&quot;</code>, sirva a imagem da sua origem ou com CORS. Se ela não carregar,
                a transição usa as cores.
            </li>
        </ul>
    ),
    manual: (
        <>
            <p>
                Copie o código da aba Código de uma transição para <code>components/transitionkit/transitions</code>,
                copie os arquivos do runtime e instale <code>gsap</code> e <code>@gsap/react</code>.
            </p>
            <p>
                Transições WebGL também precisam de <code>stage.ts</code>, <code>glsl.ts</code> e{" "}
                <code>shaderTransition.tsx</code> em <code>components/transitionkit/webgl</code>.
            </p>
            <p>
                Arquivos compartilhados: {fileLink("runtime-TS.json")}, {fileLink("webgl-TS.json")}. Use os arquivos{" "}
                <code>-JS</code> para JavaScript.
            </p>
        </>
    ),
};

export const installationCopy: Record<Locale, InstallationCopy> = { en, pt };
