"use client";

import AmbientLinesBackground from "@/components/background/AmbientLinesBackground";
import { TransitionLink } from "@transition-system/core";

export default function Home() {
    return (
        
        <main className="flex min-h-screen items-center justify-center">
            <AmbientLinesBackground />
            <TransitionLink
                href="/transitions"
                animation="draw"
                options={{
                    color: "#009bca",
                    
                }}
                className="rounded-xl bg-black px-6 py-3 font-semibold text-white"
            >
                Ir para About
            </TransitionLink>
            <TransitionLink
                href="/transitions"
                animation="multiLineH"
                options={{
                    color1: "#009bca",

                }}
                className="rounded-xl bg-black px-6 py-3 font-semibold text-white"
            >
                Ir para Aboutqwe
            </TransitionLink>
        </main>
    );
}
