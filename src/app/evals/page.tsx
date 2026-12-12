import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { EvalScorecard } from "@/components/EvalScorecard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Test results — Lekha.ai",
  description: "Test results for bill reading, rule answers and GST calculations.",
};

export default function EvalsPage() {
  return (
    <div className="min-h-dvh bg-ground text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-ground/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Lekha.ai home"><Wordmark /></Link>
          <nav className="flex items-center gap-4 text-[0.9rem] font-medium">
            <Link href="/story#architecture" className="text-ink-2 hover:text-ink">For Judges</Link>
            <Link href="/story" className="text-ink-2 hover:text-ink">The story</Link>
            <a href="/demo?as=owner" className="press rounded-full bg-mark px-4 py-2 font-semibold text-ink">Open demo</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8 max-w-3xl">
          <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3.2rem)]">Test results</h1>
          <p className="mt-3 text-[1.05rem] leading-relaxed text-ink-2">
            See how Lekha performed on bills, rule questions, notice deadlines and tax calculations.
          </p>
        </div>

        <EvalScorecard />
      </main>
    </div>
  );
}
