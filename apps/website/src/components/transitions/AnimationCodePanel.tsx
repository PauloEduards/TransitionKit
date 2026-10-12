"use client";

import {
    useMemo,
    useState,
} from "react";

import type {
    AnimationName,
    AnimationOptions,
} from "@transition-system/core";

interface AnimationCodePanelProps<
    TName extends AnimationName,
> {
    animation: TName;
    options: AnimationOptions<TName>;
}

interface CodeBlockProps {
    title: string;
    description: string;
    code: string;
    copiedKey: string;
    copied: string | null;
    onCopy: (
        key: string,
        code: string,
    ) => void;
}

function CodeBlock({
    title,
    description,
    code,
    copiedKey,
    copied,
    onCopy,
}: CodeBlockProps) {
    const isCopied =
        copied === copiedKey;

    return (
        <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-black/20">
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-4 py-3">
                <div>
                    <p className="text-sm font-medium text-zinc-200">
                        {title}
                    </p>

                    <p className="mt-0.5 text-[11px] text-zinc-600">
                        {description}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        onCopy(
                            copiedKey,
                            code,
                        )
                    }
                    className="shrink-0 rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-medium text-zinc-400 transition hover:border-white/[0.14] hover:bg-white/[0.06] hover:text-white"
                >
                    {isCopied
                        ? "Copied"
                        : "Copy"}
                </button>
            </div>

            <pre className="overflow-x-auto p-4 text-xs leading-6 [scrollbar-color:rgb(63_63_70)_transparent] [scrollbar-width:thin]">
                <code className="font-mono text-zinc-300">
                    {code}
                </code>
            </pre>
        </div>
    );
}

export default function AnimationCodePanel<
    TName extends AnimationName,
>({
    animation,
    options,
}: AnimationCodePanelProps<TName>) {
    const [copied, setCopied] =
        useState<string | null>(
            null,
        );

    /*
     * Dependências.
     *
     * É propositalmente representativo por enquanto,
     * já que o pacote ainda não está publicado.
     */
    const installCode = `pnpm add @transition-system/core`;

    /*
     * Somente os valores alterados pelo usuário
     * aparecem no código.
     */
    const usageCode = useMemo(() => {
        const entries =
            Object.entries(
                options,
            ).filter(
                ([, value]) =>
                    value !== undefined,
            );

        if (
            entries.length === 0
        ) {
            return `import { TransitionLink } from "@transition-system/core";

<TransitionLink
  href="/projects"
  animation="${animation}"
>
  Projects
</TransitionLink>`;
        }

        const optionLines =
            entries.map(
                ([key, value]) => {
                    let formattedValue: string;

                    if (
                        typeof value ===
                        "string"
                    ) {
                        formattedValue =
                            JSON.stringify(
                                value,
                            );
                    } else {
                        formattedValue =
                            JSON.stringify(
                                value,
                            );
                    }

                    return `    ${key}: ${formattedValue},`;
                },
            );

        return `import { TransitionLink } from "@transition-system/core";

<TransitionLink
  href="/projects"
  animation="${animation}"
  options={{
${optionLines.join("\n")}
  }}
>
  Projects
</TransitionLink>`;
    }, [animation, options]);

    const handleCopy = async (
        key: string,
        code: string,
    ) => {
        try {
            await navigator.clipboard.writeText(
                code,
            );

            setCopied(key);

            setTimeout(() => {
                setCopied((current) =>
                    current === key
                        ? null
                        : current,
                );
            }, 1500);
        } catch {
            setCopied(null);
        }
    };

    return (
        <div className="space-y-3">
            <CodeBlock
                title="Install dependencies"
                description="Add the transition package to your project."
                code={installCode}
                copiedKey="install"
                copied={copied}
                onCopy={handleCopy}
            />

            <CodeBlock
                title="Use the transition"
                description="Copy this snippet and adjust the options you need."
                code={usageCode}
                copiedKey="usage"
                copied={copied}
                onCopy={handleCopy}
            />
        </div>
    );
}