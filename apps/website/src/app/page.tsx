import { Hero } from "@/components/home/Hero";
import { InstallTeaser } from "@/components/home/InstallTeaser";
import { LibraryPreview } from "@/components/home/LibraryPreview";

export default function Home() {
    return (
        <main className="outline-none">
            <Hero />
            <LibraryPreview />
            <InstallTeaser />
        </main>
    );
}
