import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";
import type { Control } from "@transmotionkit/transitions/meta/defineMeta";

import type { Locale } from "./config";

/**
 * Portuguese descriptions, keyed by slug. The English text lives in each
 * transition's meta file; names are never translated.
 */
const ptDescriptions: Record<string, string> = {
    circle: "Círculos crescem do centro e uma máscara circular revela a página.",
    "diagonal-wipe": "Três faixas inclinadas entram e saem cortadas no mesmo ângulo.",
    draw: "Uma pincelada atravessa a tela e se alarga até cobrir a página.",
    ink: "Tinta marmorizada se espalha a partir do clique e depois se recolhe.",
    liquid: "Líquido inunda a tela a partir do clique e depois escorre de volta.",
    melt: "Tinta escorre do topo e sai pela parte de baixo.",
    "multi-line": "Barras empilhadas varrem a tela numa onda escalonada.",
    pixels: "Pixels arredondados preenchem a grade a partir do clique e depois somem.",
    slices: "Sete fatias inclinadas descem e depois deslizam para fora.",
    "square-fill": "Quadrados surgem em onda e somem a partir do canto oposto.",
};

/**
 * Portuguese for every control label, select option label and hint, keyed by
 * the exact English text (the same words repeat across transitions).
 */
export const ptControlText: Record<string, string> = {
    Angle: "Ângulo",
    Axis: "Eixo",
    Backward: "Para trás",
    Center: "Centro",
    Color: "Cor",
    "Color 1": "Cor 1",
    "Color 2": "Cor 2",
    "Color 3": "Cor 3",
    Direction: "Direção",
    Duration: "Duração",
    Edges: "Bordas",
    End: "Fim",
    "Enter from": "Entrar por",
    Exit: "Saída",
    "Exit from": "Sair por",
    Fill: "Preenchimento",
    Forward: "Para frente",
    Horizontal: "Horizontal",
    "Layer delay": "Atraso entre camadas",
    Photo: "Foto",
    Quantity: "Quantidade",
    Random: "Aleatório",
    "Return trip": "Ida e volta",
    Reverse: "Inversa",
    Same: "Mesma",
    Softness: "Suavidade",
    "Square size (px)": "Tamanho do quadrado (px)",
    Start: "Início",
    "Start from": "Começar por",
    Vertical: "Vertical",
    "Below 60px: thousands of squares, slower on phones.": "Abaixo de 60px: milhares de quadrados, mais lento em celulares.",
};

const ptText = (text: string) => ptControlText[text] ?? text;

export function entryDescription(entry: Pick<CatalogEntry, "slug" | "description">, locale: Locale): string {
    if (locale === "en") return entry.description;
    return ptDescriptions[entry.slug] ?? entry.description;
}

/** Copies of the controls with their visible text translated; keys, ranges and values untouched. */
export function localizeControls(controls: Control[], locale: Locale): Control[] {
    if (locale === "en") return controls;

    return controls.map((control): Control => {
        const label = ptText(control.label);
        switch (control.type) {
            case "number":
                return { ...control, label, ...(control.hint && { hint: ptText(control.hint) }) };
            case "select":
                return {
                    ...control,
                    label,
                    options: control.options.map((option) => ({ ...option, label: ptText(option.label) })),
                };
            default:
                return { ...control, label };
        }
    });
}
