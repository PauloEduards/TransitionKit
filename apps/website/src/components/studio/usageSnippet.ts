import type { CatalogEntry } from "@transmotionkit/transitions/meta/catalog";

import { previewDefaults } from "@/lib/catalog";

const INSTALL_ROOT = "@/components/transmotionkit";

/** Stands in for the site's own photo, which does not exist in the user's project. */
const PHOTO_LINE = `        image: "/your-image.jpg", // same origin, or served with CORS`;

const camelCase = (pascal: string) => pascal.charAt(0).toLowerCase() + pascal.slice(1);

const isEqual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function formatValue(value: unknown): string {
    if (Array.isArray(value)) return `[${value.map(formatValue).join(", ")}]`;
    return JSON.stringify(value);
}

/** Usage example reflecting only the options the user changed. */
export function buildUsageSnippet(
    entry: Pick<CatalogEntry, "pascalName" | "slug" | "defaults" | "previewOptions">,
    options: Record<string, unknown>,
): string {
    const name = camelCase(entry.pascalName);
    const defaults = previewDefaults(entry);
    const lines = Object.keys(defaults).flatMap((key) => {
        // A photo fill needs a photo, whether or not the preview's one was changed.
        if (key === "image" && options.fill === "image") return [PHOTO_LINE];
        if (isEqual(options[key], defaults[key])) return [];
        return [`        ${key}: ${formatValue(options[key])},`];
    });

    const optionsProp = lines.length ? ` options={{\n${lines.join("\n")}\n    }}` : "";

    return [
        `import { TransitionLink } from "${INSTALL_ROOT}/runtime/TransitionLink";`,
        `import ${name} from "${INSTALL_ROOT}/transitions/${entry.pascalName}";`,
        "",
        `<TransitionLink href="/about" transition={${name}}${optionsProp}>`,
        "    About",
        "</TransitionLink>",
    ].join("\n");
}
