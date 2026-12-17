import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

type RegistryItem = { files: { content: string }[] };

async function componentSource(pascalName: string, lang: "TS" | "JS"): Promise<string> {
    const file = join(process.cwd(), "public", "r", `${pascalName}-${lang}.json`);
    const item = JSON.parse(await readFile(file, "utf8")) as RegistryItem;
    return item.files[0].content;
}

/** Installed source of a transition, read from the generated registry. */
export async function readTransitionSources(pascalName: string): Promise<{ TS: string; JS: string }> {
    const [TS, JS] = await Promise.all([componentSource(pascalName, "TS"), componentSource(pascalName, "JS")]);
    return { TS, JS };
}
