import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { EvalScorecard } from "@/components/EvalScorecard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Eval Benchmarks — Lekha.ai",
  description: "Published accuracy, latency, trap-refusal, and deterministic tax reconciliation eval results for Lekha.ai.",
};

export default function EvalsPage() {
  return (
    <div className="min-h-dvh bg-ground text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-ground/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Lekha.ai home"><Wordmark /></Link>
          <nav className="flex items-center gap-4 text-[0.9rem] font-medium">
            <Link href="/judges" className="text-ink-2 hover:text-ink">For Judges &amp; Architecture</Link>
            <Link href="/story" className="text-ink-2 hover:text-ink">Story Mode</Link>
            <a href="/demo?as=owner" className="press rounded-full bg-mark px-4 py-2 font-semibold text-ink">Live Demo</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8 max-w-3xl">
          <span className="rounded-full bg-band px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-wider text-band-ink">
            Public Eval Scorecard
          </span>
          <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3.2rem)]">Measured benchmarks, not promises</h1>
          <p className="mt-3 text-[1.05rem] leading-relaxed text-ink-2">
            Every number below is produced directly by <code className="mono">pnpm eval</code> and <code className="mono">pnpm test</code> running across our 50-bill OCR corpus, 30 GST rule questions (with 6 out-of-library traps), 10 notice timelines, non-GST compliance rules, and 20-bill gauntlet invariants.
          </p>
        </div>

        <EvalScorecard />
      </main>
    </div>
  );
}
