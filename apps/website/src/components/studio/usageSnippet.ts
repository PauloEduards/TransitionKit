import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";

const INSTALL_ROOT = "@/components/transmotionkit";

const camelCase = (pascal: string) => pascal.charAt(0).toLowerCase() + pascal.slice(1);

const isEqual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function formatValue(value: unknown): string {
    if (Array.isArray(value)) return `[${value.map(formatValue).join(", ")}]`;
    return JSON.stringify(value);
}

/** Usage example reflecting only the options the user changed. */
export function buildUsageSnippet(
    entry: Pick<CatalogEntry, "pascalName" | "slug" | "defaults">,
    options: Record<string, unknown>,
): string {
    const name = camelCase(entry.pascalName);
    const changed = Object.keys(entry.defaults).filter((key) => !isEqual(options[key], entry.defaults[key]));

    const optionsProp = changed.length
        ? ` options={{\n${changed.map((key) => `        ${key}: ${formatValue(options[key])},`).join("\n")}\n    }}`
        : "";

    return [
        `import { TransitionLink } from "${INSTALL_ROOT}/runtime/TransitionLink";`,
        `import ${name} from "${INSTALL_ROOT}/transitions/${entry.pascalName}";`,
        "",
        `<TransitionLink href="/about" transition={${name}}${optionsProp}>`,
        "    About",
        "</TransitionLink>",
    ].join("\n");
}
