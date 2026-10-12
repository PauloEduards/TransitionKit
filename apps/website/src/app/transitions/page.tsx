// import AmbientLinesBackground from "@/components/background/AmbientLinesBackground";
import DotGrid from "@/components/background/AmbientLinesBackground";
import TransitionCatalog from "@/components/transitions/TransitionCatalog";

export default function TransitionsPage() {
    return (
        <main className="relative min-h-screen overflow-hidden">
            {/* Background */}
            <DotGrid
                className="pointer-events-none absolute! inset-0! h-full! w-full! p-0!"
            />

            {/* Conteúdo */}
            <div className="relative z-10">
                <TransitionCatalog />
            </div>
        </main>
    );
}