import { resolve } from "node:path";
import { parseArgs } from "node:util";

import { resolveBaseUrl } from "./registry/baseUrl";
import { emitRegistry } from "./registry/emit";

const { values } = parseArgs({
    options: {
        out: { type: "string" },
        catalog: { type: "string" },
        "base-url": { type: "string" },
    },
});

if (!values.out || !values.catalog) {
    console.error("Usage: build-registry --out <dir> --catalog <file> [--base-url <url>]");
    process.exit(1);
}

try {
    const baseUrl = values["base-url"]?.replace(/\/$/, "") ?? resolveBaseUrl(process.env);
    await emitRegistry({ outDir: resolve(values.out), catalogFile: resolve(values.catalog), baseUrl });
    console.log(`Registry written to ${values.out} (base URL ${baseUrl})`);
} catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
}
