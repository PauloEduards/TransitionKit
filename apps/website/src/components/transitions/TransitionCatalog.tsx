"use client";

import { useMemo, useState } from "react";

import TransitionCard from "./TransitionCard";
// import TransitionBackground from "./TransitionBackground";

import {
    transitionCatalog,
} from "@/data/transitionCatalog";

const categories = [
    {
        id: "all",
        label: "All",
    },
    {
        id: "draw",
        label: "Draw",
    },
    {
        id: "lines",
        label: "Lines",
    },
    {
        id: "circle",
        label: "Circle",
    },
] as const;

export default function TransitionCatalog() {
    const [category, setCategory] =
        useState<string>("all");

    const filteredAnimations = useMemo(() => {
        if (category === "all") {
            return transitionCatalog;
        }

        return transitionCatalog.filter(
            (item) =>
                item.metadata.category === category,
        );
    }, [category]);

    return (
        <main className="relative min-h-screen overflow-hidden bg-none">
            {/* <TransitionBackground /> */}

            {/* HERO */}
            <section className="relative mx-auto flex min-h-[85vh] max-w-7xl items-center px-6 py-24 lg:px-8">
                <div className="max-w-4xl">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-400 backdrop-blur-md">
                        Open source animation library
                    </div>

                    <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-8xl">
                        TransMotionKit
                        <span className="text-zinc-600">
                            .
                        </span>
                    </h1>

                    <p className="mt-8 max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg">
                        Animated page transitions
                        designed for modern web
                        experiences. Explore the
                        collection, customize each
                        animation and copy the code
                        directly into your project.
                    </p>

                    <div className="mt-10 flex flex-wrap gap-3">
                        <a
                            href="#catalog"
                            className="rounded-xl bg-white px-5 py-3 text-sm font-medium scroll-behavior: smooth text-zinc-950 transition hover:bg-zinc-200"
                        >
                            Explore animations
                        </a>

                        <a
                            href="https://github.com"
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/10"
                        >
                            GitHub
                        </a>
                    </div>
                </div>
            </section>

            {/* CATALOG */}
            <section
                id="catalog"
                className="relative mx-auto max-w-7xl px-6 pb-32 lg:px-8"
            >
                <div className="mb-10">
                    <div>
                        <p className="text-sm uppercase tracking-[0.2em] text-zinc-500">
                            Library
                        </p>

                        <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
                            Animation catalog
                        </h2>

                        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
                            Browse the collection and
                            open any animation to
                            customize it.
                        </p>
                    </div>
                </div>

                {/* CATEGORY FILTER */}
                <div className="mb-8 flex flex-wrap gap-2">
                    {categories.map((item) => {
                        const active =
                            category === item.id;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() =>
                                    setCategory(
                                        item.id,
                                    )
                                }
                                className={`
                                    rounded-full
                                    border
                                    px-4
                                    py-2
                                    text-sm
                                    transition
                                    ${
                                        active
                                            ? "border-white bg-white text-zinc-950"
                                            : "border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
                                    }
                                `}
                            >
                                {item.label}
                            </button>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredAnimations.map(
                        (item) => (
                            <TransitionCard
                                key={item.id}
                                item={item}
                            />
                        ),
                    )}
                </div>
            </section>
        </main>
    );
}