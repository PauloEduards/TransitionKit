import type { Dictionary } from "./en";

export const pt: Dictionary = {
    meta: {
        tagline: "Transições de página para devs criativos.",
        description:
            "Transições de página para Next.js, prontas para copiar e colar. Escolha uma, ajuste cada valor e instale o código-fonte com a CLI do shadcn.",
    },
    nav: {
        mainLabel: "Principal",
        language: "Idioma",
        homeLabel: (name: string) => `Início do ${name}`,
        library: "Biblioteca",
        installation: "Instalação",
        github: "GitHub",
    },
    footer: {
        label: "Rodapé",
        library: "Biblioteca",
        installation: "Instalação",
        source: "Código no GitHub",
    },
    home: {
        titleBefore: "Transições de página para devs ",
        titleAccent: "criativos",
        titleAfter: ".",
        intro: "Transições para Next.js, prontas para copiar e colar. Ajuste cada valor aqui e instale o código-fonte com um comando. O código é seu: edite à vontade.",
        browse: "Explorar biblioteca",
        star: "Estrela no GitHub",
        playing: "Reproduzindo",
        customizeThis: "Personalizar esta",
        libraryHeading: "Da biblioteca",
        libraryIntro: "Abra uma e o site leva você até ela com essa mesma transição.",
        transitionsWord: "transições",
        browseFull: "Ver a biblioteca completa",
        installHeading: "Instale só o código de que precisa",
        installIntro:
            "Nenhum pacote para manter atualizado. Cada transição chega ao seu projeto como um arquivo legível, com o GSAP como única dependência.",
        installGuide: "Ler o guia de instalação",
        steps: [
            {
                title: "Instale uma transição",
                body: "Um comando do shadcn copia a transição — em TypeScript ou JavaScript — e, na primeira vez, o pequeno runtime.",
            },
            {
                title: "Adicione o provider",
                body: "Envolva seu app com o TransitionProvider uma vez, em app/layout.tsx, e escolha a transição padrão.",
            },
            {
                title: "Troque seus links",
                body: "Use TransitionLink onde você usa Link. Troque a transição ou as opções dela em cada link.",
            },
        ],
    },
    notFound: {
        title: "Esta página não existe.",
        body: "O link pode estar desatualizado. Todas as transições estão na biblioteca.",
        cta: "Ir para a biblioteca",
    },
    library: {
        title: "Biblioteca",
        metaDescription:
            "Todas as transições de página do TransitionKit, com prévia ao vivo. Abra uma para personalizar e copiar o código.",
        intro: (count: number) =>
            `${count} transições de página com prévia ao vivo. Abra uma para ajustar os valores e copiar o código.`,
        all: "Todas",
        filterLabel: "Filtrar por categoria",
        search: "Buscar transições",
        noResults: "Nenhuma transição corresponde à sua busca.",
        clearFilters: "Limpar filtros",
        sidebarLabel: "Transições",
        sidebarNoMatch: (query: string) => `Nenhuma transição corresponde a “${query}”.`,
        moreIn: (category: string) => `Mais em ${category}`,
        more: "Mais transições",
        allTransitions: "Todas as transições",
    },
    engine: {
        gsap: "Animada com elementos HTML/SVG controlados pelo GSAP. Leve, roda em qualquer navegador e é fácil de ajustar no código.",
        webgl: "Desenhada pela GPU num shader WebGL. Permite efeitos orgânicos como líquido e tinta com custo fixo por pixel. Precisa de WebGL2; sem ele, vira um fade.",
    },
    studio: {
        viewLabel: "Visualização da transição",
        preview: "Prévia",
        code: "Código",
        reset: "Restaurar",
        play: "Reproduzir",
        playTitle: "Reproduzir esta transição na tela inteira",
        customize: "Personalizar",
        playPreviews: "Retomar prévias",
        pausePreviews: "Pausar prévias",
        mockHome: "Início",
        mockAbout: "Sobre",
    },
    code: {
        language: "Linguagem",
        install: "Instalar",
        installDescription: "Adiciona esta transição e, na primeira vez, o runtime do TransitionKit ao seu projeto.",
        useIt: "Como usar",
        useItDescription: "Reflete as opções que você mudou em Personalizar.",
        wrapBefore: "Envolva seu app com o ",
        wrapAfter: " uma vez — veja ",
        installationLink: "Instalação",
        source: "Código-fonte",
        sourceDescription: "O arquivo que fica com você depois de instalar. Edite o que quiser.",
        dependencies: "Dependências",
    },
    copy: {
        copy: "Copiar",
        copied: "Copiado",
        failed: "Falha ao copiar",
    },
    fields: {
        about: (label: string) => `Sobre ${label}`,
        hex: (label: string) => `Valor hex de ${label}`,
        picker: (label: string) => `Seletor de ${label}`,
    },
};
