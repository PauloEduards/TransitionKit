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
};
