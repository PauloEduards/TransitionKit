import { CategoryStrip } from "@/components/home/CategoryStrip";
import { Hero } from "@/components/home/Hero";
import { InstallTeaser } from "@/components/home/InstallTeaser";

export default function Home() {
    return (
        <main className="outline-none">
            <Hero />
            <CategoryStrip />
            <InstallTeaser />
        </main>
    );
}
