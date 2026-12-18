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
    metaDescription: "Add TransMotionKit page transitions to a Next.js App Router project with the shadcn CLI.",
    title: "Installation",
    intro: "TransMotionKit copies transitions into your project as source files. Set it up once, then add transitions whenever you need them.",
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
        <>
            <ul className="list-disc space-y-0.5 pl-5">
                <li>Next.js with the App Router</li>
                <li>React 19</li>
                <li>
                    The shadcn CLI, run with <code>npx</code> — no global install needed
                </li>
            </ul>
            <p>
                GSAP and <code>@gsap/react</code> are installed for you as dependencies.
            </p>
        </>
    ),
    install: {
        before: (
            <p>
                Pick a transition in the {libraryLink("library")} and run its command. Swap <code>TS</code> for{" "}
                <code>JS</code> in the name for a JavaScript project.
            </p>
        ),
        after: (
            <p>
                The first install also adds the runtime to <code>components/transmotionkit/runtime</code>. Later
                installs reuse it.
            </p>
        ),
    },
    provider: (
        <p>
            Wrap your app once in <code>app/layout.tsx</code>. The provider renders the overlay and waits for the next
            page before revealing it.
        </p>
    ),
    links: (
        <p>
            <code>TransitionLink</code> works like Next&apos;s <code>Link</code>. Ctrl/Cmd-click, new tabs, external URLs
            and same-page links keep their normal behavior.
        </p>
    ),
    table: { prop: "Prop", default: "Default", description: "Description" },
    providerOptions: {
        transition: "Default transition for every link.",
        options: "Options for the default transition.",
        animateOnBack: "Reveal the page on browser back/forward too.",
        reducedMotion: 'With reduced motion enabled: a short fade, or "none" for instant navigation.',
        readyTimeout: "Longest wait (ms) for the next page before revealing anyway.",
    },
    performance: (
        <>
            <p>
                Outside a transition the runtime costs nothing: no elements, timers or listeners. By default, GSAP
                transitions animate at most 60 DOM or SVG elements and never animate layout properties. Square Fill is
                the exception: small squares mean many cells, up to 2,500.
            </p>
            <p>
                Raising options like <code>quantity</code> or lowering <code>squareSize</code> adds elements and costs
                more on low-end phones. That trade-off is yours to make.
            </p>
            <p>
                WebGL transitions draw on a canvas, only while a transition runs, at a device pixel ratio of at most 2
                and at most 2.1 million pixels per frame. Nothing is kept alive afterwards.
            </p>
        </>
    ),
    webgl: (
        <>
            <p>
                Transitions tagged WebGL are drawn by a shader and need WebGL2. Without it they fall back to a fade, so
                navigation still works.
            </p>
            <p>If shadcn asks to overwrite the runtime files, accept: WebGL transitions need the current runtime.</p>
            <p>
                With <code>fill: &quot;image&quot;</code>, serve the photo from the same origin as your site or with
                CORS headers. If it cannot load, the transition plays in its colors instead.
            </p>
        </>
    ),
    manual: (
        <>
            <p>
                Prefer not to use the CLI? Open a transition&apos;s Code tab, copy the source into{" "}
                <code>components/transmotionkit/transitions</code>, copy the runtime files the same way, and install{" "}
                <code>gsap</code> and <code>@gsap/react</code>.
            </p>
            <p>
                WebGL transitions also need <code>stage.ts</code>, <code>glsl.ts</code> and{" "}
                <code>shaderTransition.tsx</code> in <code>components/transmotionkit/webgl</code>. GSAP transitions do
                not.
            </p>
            <p>
                The source of these shared files is in {fileLink("runtime-TS.json")} and {fileLink("webgl-TS.json")}.
                For JavaScript, use the <code>-JS</code> files.
            </p>
        </>
    ),
};

const pt: InstallationCopy = {
    metaDescription:
        "Adicione as transições de página do TransMotionKit a um projeto Next.js com App Router usando a CLI do shadcn.",
    title: "Instalação",
    intro: "O TransMotionKit copia as transições para o seu projeto como arquivos de código-fonte. Configure uma vez e adicione transições sempre que precisar.",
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
        <>
            <ul className="list-disc space-y-0.5 pl-5">
                <li>Next.js com o App Router</li>
                <li>React 19</li>
                <li>
                    A CLI do shadcn, executada com <code>npx</code> — sem instalação global
                </li>
            </ul>
            <p>
                O GSAP e o <code>@gsap/react</code> são instalados para você como dependências.
            </p>
        </>
    ),
    install: {
        before: (
            <p>
                Escolha uma transição na {libraryLink("biblioteca")} e rode o comando dela. Troque <code>TS</code> por{" "}
                <code>JS</code> no nome para um projeto em JavaScript.
            </p>
        ),
        after: (
            <p>
                A primeira instalação também adiciona o runtime em <code>components/transmotionkit/runtime</code>. As
                seguintes reaproveitam esse runtime.
            </p>
        ),
    },
    provider: (
        <p>
            Envolva seu app uma vez em <code>app/layout.tsx</code>. O provider renderiza o overlay e espera a próxima
            página antes de revelá-la.
        </p>
    ),
    links: (
        <p>
            O <code>TransitionLink</code> funciona como o <code>Link</code> do Next. Ctrl/Cmd-clique, novas abas, URLs
            externas e links para a mesma página mantêm o comportamento normal.
        </p>
    ),
    table: { prop: "Prop", default: "Padrão", description: "Descrição" },
    providerOptions: {
        transition: "Transição padrão de todos os links.",
        options: "Opções da transição padrão.",
        animateOnBack: "Revela a página também ao voltar/avançar no navegador.",
        reducedMotion: 'Com movimento reduzido ativado: um fade curto, ou "none" para navegação instantânea.',
        readyTimeout: "Tempo máximo de espera (ms) pela próxima página antes de revelar mesmo assim.",
    },
    performance: (
        <>
            <p>
                Fora de uma transição, o runtime não custa nada: nenhum elemento, timer ou listener. Por padrão, as
                transições GSAP animam no máximo 60 elementos DOM ou SVG e nunca animam propriedades de layout. Square
                Fill é a exceção: quadrados pequenos significam muitas células, até 2.500.
            </p>
            <p>
                Aumentar opções como <code>quantity</code> ou diminuir <code>squareSize</code> adiciona elementos e
                custa mais em celulares mais fracos. Essa escolha é sua.
            </p>
            <p>
                As transições WebGL desenham num canvas, só enquanto a transição roda, com densidade de pixels de no
                máximo 2 e no máximo 2,1 milhões de pixels por quadro. Nada fica ativo depois.
            </p>
        </>
    ),
    webgl: (
        <>
            <p>
                As transições marcadas como WebGL são desenhadas por um shader e precisam de WebGL2. Sem ele, viram um
                fade, e a navegação continua funcionando.
            </p>
            <p>
                Se o shadcn pedir para sobrescrever os arquivos do runtime, aceite: as transições WebGL precisam do
                runtime atual.
            </p>
            <p>
                Com <code>fill: &quot;image&quot;</code>, sirva a foto da mesma origem do seu site ou com cabeçalhos
                CORS. Se ela não carregar, a transição usa as cores definidas.
            </p>
        </>
    ),
    manual: (
        <>
            <p>
                Prefere não usar a CLI? Abra a aba Código de uma transição, copie o código-fonte para{" "}
                <code>components/transmotionkit/transitions</code>, copie os arquivos do runtime do mesmo jeito e
                instale <code>gsap</code> e <code>@gsap/react</code>.
            </p>
            <p>
                As transições WebGL também precisam de <code>stage.ts</code>, <code>glsl.ts</code> e{" "}
                <code>shaderTransition.tsx</code> em <code>components/transmotionkit/webgl</code>. As transições GSAP
                não.
            </p>
            <p>
                O código desses arquivos compartilhados está em {fileLink("runtime-TS.json")} e{" "}
                {fileLink("webgl-TS.json")}. Para JavaScript, use os arquivos <code>-JS</code>.
            </p>
        </>
    ),
};

export const installationCopy: Record<Locale, InstallationCopy> = { en, pt };
