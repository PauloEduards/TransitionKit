"use client";

import { useEffect, useRef, useState } from "react";

import {
    AnimationSvg,
    animations,
    playAnimation,
    TransitionLink,
} from "@transition-system/core";

import type { TransitionCatalogItem } from "@/data/transitionCatalog";

interface TransitionCardProps {
    item: TransitionCatalogItem;
}

type PreviewPage = 1 | 2;

export default function TransitionCard({
    item,
}: TransitionCardProps) {
    const transition = animations[item.id];

    const [refs] = useState(() =>
        transition.createRefs(),
    );

    const [previewPage, setPreviewPage] =
        useState<PreviewPage>(1);

    const previewPageRef =
        useRef<PreviewPage>(1);

    useEffect(() => {
        let cancelled = false;

        let timeout:
            | ReturnType<typeof setTimeout>
            | null = null;

        /*
         * Sempre começa pela Page 1
         * quando o card é montado.
         */
        previewPageRef.current = 1;
        // setPreviewPage(1);

        const delay = (
            milliseconds: number,
        ) =>
            new Promise<void>(
                (resolve) => {
                    timeout = setTimeout(
                        resolve,
                        milliseconds,
                    );
                },
            );

        const swapPreviewPage = () => {
            if (cancelled) {
                return;
            }

            const nextPage =
                previewPageRef.current === 1
                    ? 2
                    : 1;

            previewPageRef.current =
                nextPage;

            setPreviewPage(nextPage);
        };

        const loop = async () => {
            /*
             * Dá um pequeno tempo para o
             * card aparecer antes da primeira
             * transição.
             */
            await delay(500);

            while (!cancelled) {
                await playAnimation(
                    item.id,
                    refs,
                    swapPreviewPage,
                );

                if (cancelled) {
                    return;
                }

                /*
                 * Mantém a página visível
                 * antes da próxima navegação.
                 */
                await delay(700);
            }
        };

        void loop();

        return () => {
            cancelled = true;

            if (timeout) {
                clearTimeout(timeout);
            }
        };
    }, [item.id, refs]);

    return (
        <TransitionLink
            href={`/transitions/${item.id}`}
            animation={item.id}
            className="group block"
        >
            <article className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/80 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-zinc-900">
                {/* =================================================
                 * PREVIEW
                 * ================================================= */}
                <div className="relative aspect-video overflow-hidden bg-zinc-950">
                    {/* PAGE 1 / PAGE 2 */}
                    <div
                                    className={[
                                        "absolute inset-0 flex items-center justify-center transition-colors duration-300",
                                        previewPage ===
                                        1
                                            ? "bg-zinc-950"
                                            : "bg-zinc-700",
                                    ].join(
                                        " ",
                                    )}
                                >
                                    <div className="text-center">
                                        <p
                                            className={[
                                                "text-5xl font-semibold tracking-tight sm:text-6xl",
                                                previewPage ===
                                                1
                                                    ? "text-zinc-700"
                                                    : "text-zinc-900",
                                            ].join(
                                                " ",
                                            )}
                                        >
                                            PAGE{" "}
                                            {
                                                previewPage
                                            }
                                        </p>

                                        <p
                                            className={[
                                                "mt-3 text-xs uppercase tracking-[0.3em]",
                                                previewPage ===
                                                1
                                                    ? "text-zinc-600"
                                                    : "text-zinc-800",
                                            ].join(
                                                " ",
                                            )}
                                        >
                                            Simulated page
                                        </p>
                                    </div>
                                </div>

                    {/* TRANSITION */}
                    <div className="absolute inset-0">
                        <AnimationSvg
                            animation={item.id}
                            refs={refs}
                            preview
                        />
                    </div>

                    {/* FADE */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                </div>

                {/* =================================================
                 * INFO
                 * ================================================= */}
                <div className="p-5">
                    <div className="flex items-center justify-between gap-4">
                        <h3 className="font-semibold text-white">
                            {
                                item.metadata
                                    .name
                            }
                        </h3>

                        <span className="text-xs uppercase tracking-wide text-zinc-500">
                            {
                                item.metadata
                                    .category
                            }
                        </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-400">
                        {
                            item.metadata
                                .description
                        }
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                        <span className="text-sm text-zinc-500">
                            Explore animation
                        </span>

                        <span className="text-zinc-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white">
                            →
                        </span>
                    </div>
                </div>
            </article>
        </TransitionLink>
    );
}