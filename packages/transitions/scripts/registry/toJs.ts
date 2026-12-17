import prettier from "prettier";
import ts from "typescript";

/** Strips TypeScript from a source file, keeping JSX, then formats it. */
export async function toJs(tsSource: string, fileName: string): Promise<string> {
    const { outputText } = ts.transpileModule(tsSource, {
        fileName,
        compilerOptions: {
            jsx: ts.JsxEmit.Preserve,
            target: ts.ScriptTarget.ES2020,
            module: ts.ModuleKind.ESNext,
        },
    });

    return prettier.format(outputText, { parser: "babel", tabWidth: 4, printWidth: 100 });
}
