import type { ReactNode } from "react";

import { CopyButton } from "./CopyButton";

type Props = {
    code: string;
    /** Shown in the header bar, e.g. a file name or "Terminal". */
    title?: ReactNode;
    maxHeight?: string;
};

export function CodeBlock({ code, title, maxHeight }: Props) {
    return (
        <div className="overflow-hidden rounded-card border border-border bg-bg">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2">
                <span className="truncate font-mono text-xs text-text-subtle">{title}</span>
                <CopyButton text={code} />
            </div>
            <pre
                className="overflow-auto p-4 font-mono text-[13px] leading-6 text-text [scrollbar-width:thin]"
                style={maxHeight ? { maxHeight } : undefined}
            >
                <code>{code}</code>
            </pre>
        </div>
    );
}
