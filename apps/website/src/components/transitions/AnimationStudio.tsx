"use client";

import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import Link from "next/link";

import {
    AnimationSvg,
    getAnimation,
    getAnimationColorValues,
    playAnimation,
    resolveAnimationOptions,
    type AnimationMetadata,
    type AnimationName,
    type AnimationOptions,
} from "@transition-system/core";

import AnimationControlsPanel from "./AnimationControlsPanel";
import AnimationCodePanel from "./AnimationCodePanel";
import TransitionSidebar from "./TransitionSidebar";

interface AnimationStudioProps<
    TName extends AnimationName,
> {
    animation: TName;
}

type PanelMode =
    | "settings"
    | "code";

type PreviewPage = 1 | 2;

export default function AnimationStudio<
    TName extends AnimationName,
>({
    animation,
}: AnimationStudioProps<TName>) {
    const animationModule =
        getAnimation(animation);

    const [refs] = useState(() =>
        animationModule.createRefs(),
    );

    /*
     * Somente os valores alterados
     * pelo usuário.
     */
    const [options, setOptions] = useState<
        AnimationOptions<TName>
    >(
        () =>
            ({}) as AnimationOptions<TName>,
    );

    /*
     * Settings / Code
     */
    const [panelMode, setPanelMode] =
        useState<PanelMode>(
            "settings",
        );

    /*
     * Página atualmente visível no preview.
     *
     * 1 = página preta
     * 2 = página cinza
     */
    const [previewPage, setPreviewPage] =
        useState<PreviewPage>(1);

    /*
     * Mantemos a página também em uma ref
     * para o loop da animação conseguir
     * alterná-la sem precisar reiniciar
     * o useEffect.
     */
    const previewPageRef =
        useRef<PreviewPage>(1);

    /*
     * Defaults + overrides.
     */
    const resolvedOptions = useMemo(
        () =>
            resolveAnimationOptions(
                animation,
                options,
            ),
        [animation, options],
    );

    /*
     * Cores resolvidas.
     */
    const colors =
        getAnimationColorValues(
            animation,
            options,
        );

    /*
     * Metadata da animação atual.
     */
    const metadata =
        animationModule.metadata as unknown as AnimationMetadata<
            AnimationOptions<TName>,
            TName
        >;

    /*
     * Loop do preview.
     *
     * Fluxo:
     *
     * Page 1
     *   ↓
     * animação cobre
     *   ↓
     * troca para Page 2
     *   ↓
     * animação revela
     *   ↓
     * espera
     *   ↓
     * animação cobre
     *   ↓
     * troca para Page 1
     */
    useEffect(() => {
        let cancelled = false;

        let timeout:
            | ReturnType<typeof setTimeout>
            | undefined;

        /*
         * Sempre começamos a página novamente
         * quando a animação/rota muda.
         */
        previewPageRef.current = 1;
        // setPreviewPage(1);

        const delay = (
            milliseconds: number,
        ) =>
            new Promise<void>(
                (resolve) => {
                    timeout =
                        setTimeout(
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
                previewPageRef.current ===
                1
                    ? 2
                    : 1;

            previewPageRef.current =
                nextPage;

            setPreviewPage(nextPage);
        };

        const runLoop = async () => {
            /*
             * Pequeno delay para o preview
             * aparecer antes da primeira animação.
             */
            await delay(500);

            while (!cancelled) {
                await playAnimation(
                    animation,
                    refs,
                    swapPreviewPage,
                    options,
                );

                if (cancelled) {
                    return;
                }

                /*
                 * Tempo em que a "página"
                 * fica visível antes de
                 * iniciar a próxima navegação.
                 */
                await delay(900);
            }
        };

        void runLoop();

        return () => {
            cancelled = true;

            if (timeout) {
                clearTimeout(timeout);
            }
        };
    }, [
        animation,
        refs,
        options,
    ]);

    return (
        <main className="min-h-screen bg-zinc-950 text-white">
            <div className="mx-auto max-w-[1800px] px-4 py-5 sm:px-6 lg:px-8">
                <div className="grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)_320px] xl:grid-cols-[270px_minmax(0,1fr)_340px]">
                    {/* =====================================================
                     * SIDEBAR
                     * ===================================================== */}
                    <div className="hidden lg:block">
                        <TransitionSidebar
                            currentAnimation={
                                animation
                            }
                        />
                    </div>

                    {/* =====================================================
                     * CENTRO
                     * ===================================================== */}
                    <div className="min-w-0">
                        {/* HEADER */}
                        <header className="mb-6">
                            <Link
                                href="/transitions"
                                className="inline-flex items-center text-sm text-zinc-600 transition hover:text-white"
                            >
                                ← Back to animations
                            </Link>

                            <div className="mt-6">
                                <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-600">
                                    {
                                        metadata.category
                                    }
                                </p>

                                <div className="mt-2 flex items-end justify-between gap-6">
                                    <div className="min-w-0">
                                        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                                            {
                                                metadata.name
                                            }
                                        </h1>

                                        <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
                                            {
                                                metadata.description
                                            }
                                        </p>
                                    </div>

                                    {colors.length >
                                        0 && (
                                        <div className="hidden shrink-0 items-center gap-2 sm:flex">
                                            {colors.map(
                                                (
                                                    color,
                                                    index,
                                                ) => (
                                                    <span
                                                        key={`${color}-${index}`}
                                                        className="h-4 w-4 rounded-full border border-white/10 shadow-sm"
                                                        style={{
                                                            backgroundColor:
                                                                color,
                                                        }}
                                                    />
                                                ),
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </header>

                        {/* =================================================
                         * PREVIEW
                         * ================================================= */}
                        <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900 shadow-[0_25px_70px_rgba(0,0,0,0.4)]">
                            <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-950">
                                {/* =========================================
                                 * PAGE 1 / PAGE 2
                                 * ========================================= */}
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
                                                "text-7xl font-semibold tracking-tight sm:text-6xl",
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

                                {/* =========================================
                                 * TRANSITION
                                 * ========================================= */}
                                <AnimationSvg
                                    animation={
                                        animation
                                    }
                                    refs={refs}
                                    preview
                                    options={
                                        resolvedOptions
                                    }
                                />

                                

                                
                            </div>
                        </section>

                        {/* =================================================
                         * MOBILE / TABLET CONTROLS
                         * ================================================= */}
                        <div className="mt-5 lg:hidden">
                            <ControlPanel
                                panelMode={
                                    panelMode
                                }
                                setPanelMode={
                                    setPanelMode
                                }
                                metadata={
                                    metadata
                                }
                                options={
                                    options
                                }
                                resolvedOptions={
                                    resolvedOptions
                                }
                                setOptions={
                                    setOptions
                                }
                                animation={
                                    animation
                                }
                            />
                        </div>
                    </div>

                    {/* =====================================================
                     * DESKTOP CONTROLS
                     * ===================================================== */}
                    <div className="hidden lg:sticky lg:top-5 lg:block">
                        <ControlPanel
                            panelMode={
                                panelMode
                            }
                            setPanelMode={
                                setPanelMode
                            }
                            metadata={
                                metadata
                            }
                            options={
                                options
                            }
                            resolvedOptions={
                                resolvedOptions
                            }
                            setOptions={
                                setOptions
                            }
                            animation={
                                animation
                            }
                        />
                    </div>
                </div>
            </div>
        </main>
    );
}

/* =========================================================
 * CONTROL PANEL
 * ========================================================= */

interface ControlPanelProps<
    TName extends AnimationName,
> {
    panelMode: PanelMode;
    setPanelMode: (
        mode: PanelMode,
    ) => void;
    metadata: AnimationMetadata<
        AnimationOptions<TName>,
        TName
    >;
    options: AnimationOptions<TName>;
    resolvedOptions: AnimationOptions<TName>;
    setOptions: (
        options: AnimationOptions<TName>,
    ) => void;
    animation: TName;
}

function ControlPanel<
    TName extends AnimationName,
>({
    panelMode,
    setPanelMode,
    metadata,
    options,
    resolvedOptions,
    setOptions,
    animation,
}: ControlPanelProps<TName>) {
    return (
        <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/80 shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
            {/* HEADER */}
            <div className="border-b border-white/[0.07] px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-sm font-semibold text-white">
                            {panelMode ===
                            "settings"
                                ? "Customize"
                                : "Code"}
                        </p>

                        <p className="mt-0.5 text-[11px] text-zinc-600">
                            {panelMode ===
                            "settings"
                                ? "Adjust the animation parameters."
                                : "Copy the installation and usage code."}
                        </p>
                    </div>

                    <div className="flex shrink-0 rounded-lg border border-white/[0.07] bg-black/20 p-1">
                        <button
                            type="button"
                            aria-pressed={
                                panelMode ===
                                "settings"
                            }
                            onClick={() =>
                                setPanelMode(
                                    "settings",
                                )
                            }
                            className={[
                                "rounded-md px-3 py-2 text-[11px] font-medium transition",
                                panelMode ===
                                "settings"
                                    ? "bg-white text-zinc-950 shadow-sm"
                                    : "text-zinc-500 hover:text-zinc-200",
                            ].join(
                                " ",
                            )}
                        >
                            Settings
                        </button>

                        <button
                            type="button"
                            aria-pressed={
                                panelMode ===
                                "code"
                            }
                            onClick={() =>
                                setPanelMode(
                                    "code",
                                )
                            }
                            className={[
                                "rounded-md px-3 py-2 text-[11px] font-medium transition",
                                panelMode ===
                                "code"
                                    ? "bg-white text-zinc-950 shadow-sm"
                                    : "text-zinc-500 hover:text-zinc-200",
                            ].join(
                                " ",
                            )}
                        >
                            <span className="font-mono">
                                {"</>"}
                            </span>{" "}
                            Code
                        </button>
                    </div>
                </div>
            </div>

            {/* CONTENT */}
            <div className="max-h-[calc(100vh-9rem)] overflow-y-auto p-4 [scrollbar-color:rgb(63_63_70)_transparent] [scrollbar-width:thin]">
                {panelMode ===
                "settings" ? (
                    <AnimationControlsPanel<
                        AnimationOptions<TName>
                    >
                        metadata={
                            metadata
                        }
                        overrides={
                            options
                        }
                        resolvedOptions={
                            resolvedOptions
                        }
                        onChange={
                            setOptions
                        }
                    />
                ) : (
                    <AnimationCodePanel
                        animation={
                            animation
                        }
                        options={
                            options
                        }
                    />
                )}
            </div>
        </section>
    );
}