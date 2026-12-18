import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";
import type { Control } from "@transmotionkit/transitions/meta/defineMeta";

import type { Locale } from "./config";

/**
 * Portuguese descriptions, keyed by slug. The English text lives in each
 * transition's meta file; names are never translated.
 */
const ptDescriptions: Record<string, string> = {
    circle: "Discos crescem do centro um após o outro, até que uma máscara circular se abre entre eles e revela a página.",
    "diagonal-wipe":
        "Três faixas inclinadas entram uma após a outra, e depois a pilha se desfaz cortada no mesmo ângulo.",
    draw: "Uma única pincelada atravessa a tela e se alarga até cobrir a página.",
    ink: "A tinta floresce a partir do clique em redemoinhos turbulentos e marmorizados até encharcar a página, e depois se recolhe para o mesmo ponto.",
    liquid: "Duas gotas de líquido com bordas suaves e onduladas se espalham a partir do clique, inundam a tela e depois escorrem de volta até ele.",
    melt: "A tinta derrete do topo numa frente que cede e goteja até inundar a tela, e depois escorre pela parte de baixo.",
    "multi-line": "Barras empilhadas varrem a tela numa onda escalonada, na horizontal ou na vertical.",
    pixels: "Pixels arredondados crescem célula a célula numa onda a partir do clique até a grade preencher a tela, e depois encolhem na mesma ordem.",
    slices: "Sete fatias inclinadas descem uma após a outra para cobrir a tela, e depois deslizam para fora na mesma ordem.",
    "square-fill": "Uma grade de quadrados surge como uma onda pela tela e depois se dissolve a partir do canto oposto.",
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
    "Below 60px the grid grows to thousands of squares and performance drops a lot, especially on phones. Type a smaller value only if you really need it.":
        "Abaixo de 60px a grade passa a ter milhares de quadrados e o desempenho cai muito, principalmente em celulares. Digite um valor menor só se realmente precisar.",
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
