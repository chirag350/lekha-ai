import Link from "next/link";
import { ArrowRight, CheckCircle2, Cpu, Database, FileSpreadsheet, Lock, ShieldCheck } from "lucide-react";
import { Chip, SimBadge, Wordmark } from "@/components/brand";
import { EvalScorecard } from "@/components/EvalScorecard";
import { WhatsAppWhy } from "@/components/WhatsAppNote";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "For Judges & Architecture — Lekha.ai",
  description: "Technical architecture, 7 Lyzr AI Agents + Deterministic TypeScript Engine split, ASP-over-GSP roadmap, statutory auth model, and live eval scorecard.",
};

const LYZR_AGENTS = [
  {
    name: "1. Router (`router`)",
    role: "Multilingual Intent Classification",
    detail: "Classifies free-form EN / HI / KN text into GST, FSSAI, TDS/TRACES, ESI/PF, MSME 43B(h), notice, or forwarded-bill flows (legacy CA/referral intents removed).",
  },
  {
    name: "2. Reader (`reader`)",
    role: "Primary Vision Extraction (Images)",
    detail: "Reads JPEG/PNG/WebP invoices and blurry thermal receipts into strict JSON. PDFs route directly through `llm.ts` vision rather than Lyzr image tools.",
  },
  {
    name: "3. Verifier (`verifier`)",
    role: "Adversarial Dual-Pass Cross-Check",
    detail: "Runs a second independent vision read on invoice number, GSTINs, date, and totals; disagrees -> flags `verifyMismatch` and asks the owner instead of guessing.",
  },
  {
    name: "4. Intake (`intake`)",
    role: "Unstructured Text Sale Parsing",
    detail: "Scoped strictly to `source: \"sale_from_text\"` (creating an invoice from WhatsApp/Telegram/chat text). Redundant post-OCR LLM cleanRead hops were removed.",
  },
  {
    name: "5. Compliance Rules (`rules`)",
    role: "RAG-Grounded Statutory Q&A",
    detail: "Answers GST & MSME questions from pgvector-indexed rules (CGST, April 2026 FSSAI Form D-1/FoSCoS, TRACES, ESI/PF, 43B(h), QRMP, Composition, RCM-GTA, s.49) and refuses out-of-library traps (`sure: false`).",
  },
  {
    name: "6. Notice Triage (`noticeTriage`)",
    role: "Plain-Language Notice Explanations",
    detail: "Drafts DRC-01B / DRC-01C / ASMT-10 / TRACES TDS / FSSAI evidence summaries using pre-computed TypeScript numbers with an explicit CA advisory fallback when unsure.",
  },
  {
    name: "7. Inbox (`inbox`)",
    role: "hi@lekhaai.xyz Mail & Attachment Router",
    detail: "Parses forwarded government emails (GSTN, TRACES, EPFO, ESIC, FoSCoS) AND routes forwarded vendor PDF/image invoices straight into `reader` + `verifier`.",
  },
] as const;

const DETERMINISTIC_MODULES = [
  {
    was: "Retired Wrapper: Credit Guard",
    now: "`src/gst/credit` + `src/gst/blocked.ts` + `src/gst/ims.ts` + `bot.*.json`",
    why: "Safe ITC calculations, CGST s.17(5) blocked food/personal items, and 2026 IMS Accept/Reject/Pending state transitions run in pure integer-paise TypeScript with localized templates—guaranteeing zero LLM rupee hallucination.",
  },
  {
    was: "Retired Wrapper: Truck Shield",
    now: "`src/gst/eway.ts` + `src/gst/penalty.ts` + bilingual driver links",
    why: "₹50,000 inter-state thresholds, 180-day document age blocks, 8-hour Rule 138(10) Part-B expiry checks, and s.129 200% fine math belong in deterministic rule evaluators, not LLM prose.",
  },
  {
    was: "Retired Wrapper: Returns Summary",
    now: "`src/gst/returns.ts` + `bot.*.json` templates",
    why: "GSTR-1/1A, GSTR-3B set-off (CGST s.49 / Rule 88A), and cash-payable math run in unit-tested TypeScript so no generative model can ever reformat or alter a tax total.",
  },
] as const;

export default async function JudgesPage() {
  return (
    <div className="min-h-dvh bg-ground text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-ground/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Lekha.ai home"><Wordmark /></Link>
          <nav className="flex flex-wrap items-center gap-3 text-[0.9rem] font-medium sm:gap-5">
            <Link href="/" className="text-ink-2 hover:text-ink">MSME Site</Link>
            <Link href="/story" className="text-ink-2 hover:text-ink">Story Mode</Link>
            <Link href="/evals" className="text-ink-2 hover:text-ink">Live Evals</Link>
            <a href="/demo?as=owner" className="press inline-flex items-center gap-1.5 rounded-full bg-mark px-4 py-2 font-semibold text-ink">
              Owner Demo <ArrowRight className="size-4" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        {/* Hero */}
        <section className="max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="ink">Tech4Bharat GAVS Hackathon 2026 · PS 3.1</Chip>
            <SimBadge />
          </div>
          <h1 className="display text-[clamp(2.1rem,4.8vw,3.5rem)] leading-[1.08]">
            For Judges &amp; Architecture Review
          </h1>
          <p className="text-[1.08rem] leading-relaxed text-ink-2">
            We keep the homepage 100% focused on shop and canteen owners in plain language. Every technical detail—our <b>7 Lyzr AI Agents + Deterministic TypeScript Engine</b> split, model stack, published eval scorecard, <b>ASP-over-GSP</b> integration model, and <b>4-digit PIN vs. GSTN MFA/EVC</b> boundary—lives cleanly right here.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <a href="/demo?as=owner" className="press inline-flex items-center gap-2 rounded-full bg-band px-5 py-2.5 text-[0.92rem] font-medium text-band-ink hover:bg-band-2">
              Open Vijaya Machine Shop (Demo PIN: 2468)
            </a>
            <a href="/demo?as=canteen" className="press inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-[0.92rem] font-medium ring-1 ring-line hover:ring-ink">
              Open Annapoorna Canteen (₹20k FSSAI Demo)
            </a>
            <a href="/demo?as=janai" className="press inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-[0.92rem] font-medium ring-1 ring-line hover:ring-ink">
              JanAI Café Assisted Mode
            </a>
          </div>
        </section>

        {/* Architecture Split */}
        <section className="space-y-6">
          <div>
            <h2 className="text-[1.45rem] font-semibold tracking-tight">
              AI handles perception &amp; language; tested code computes every rupee
            </h2>
            <p className="mt-1 text-[0.98rem] text-ink-2">
              We audited all 10 initial Lyzr agents: <b>7 genuinely ambiguous AI agents</b> remain orchestrated through Lyzr Studio, while <b>3 pure prose wrappers</b> were consolidated into deterministic TypeScript functions + localized templates so an LLM can never invent or misquote tax totals.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <h3 className="flex items-center gap-2 text-[1.02rem] font-semibold">
                <Cpu className="size-4 text-blue" /> 7 Active Lyzr Agents
              </h3>
              <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                {LYZR_AGENTS.map((a) => (
                  <div key={a.name} className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold">{a.name}</span>
                      <span className="rounded-full bg-blue-soft px-2.5 py-0.5 text-[0.75rem] font-medium text-blue">{a.role}</span>
                    </div>
                    <p className="mt-1 text-[0.88rem] leading-relaxed text-ink-2">{a.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <h3 className="flex items-center gap-2 text-[1.02rem] font-semibold">
                <ShieldCheck className="size-4 text-safe" /> 3 Retired Wrappers → Deterministic TS
              </h3>
              <div className="space-y-3">
                {DETERMINISTIC_MODULES.map((m) => (
                  <div key={m.was} className="rounded-2xl border border-line bg-card p-4">
                    <div className="text-[0.8rem] font-medium text-ink-3">{m.was}</div>
                    <div className="mono mt-0.5 text-[0.86rem] font-semibold text-safe">{m.now}</div>
                    <p className="mt-1.5 text-[0.86rem] leading-relaxed text-ink-2">{m.why}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Stack */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icon: Cpu, t: "Orchestration & LLM", d: "Lyzr Agent Studio (7 active agents) + OpenRouter / Gemini 2.5 Flash-Lite & Pro fallback; direct llm.ts path for multi-page PDF bills." },
            { Icon: Database, t: "Core Stack & Storage", d: "Next.js 16 App Router, React 19, Drizzle ORM on Postgres + pgvector rule embeddings, Upstash QStash durable outbox retries." },
            { Icon: FileSpreadsheet, t: "Voice & Exports", d: "Sarvam Saaras v3 STT (EN/HI/KN) + Bulbul v4 Flash (static Story audio zero-cost CDN); 1-click Compliance Pack ZIP (Tally XML + XLSX + GSTR-1 JSON)." },
            { Icon: Lock, t: "Safety & Refusal Gate", d: "Strict `sure: false` out-of-library abstention recommending a qualified CA; clean bills auto-save with Edit/Undo to avoid approval fatigue." },
          ].map(({ Icon, t, d }) => (
            <div key={t} className="rounded-2xl border border-line bg-card p-5">
              <Icon className="size-5 text-mark" />
              <h3 className="mt-3 font-semibold">{t}</h3>
              <p className="mt-1.5 text-[0.86rem] leading-relaxed text-ink-2">{d}</p>
            </div>
          ))}
        </section>

        {/* Live Scorecard */}
        <section className="rounded-[24px] border border-line bg-ground-2/60 p-6 sm:p-8">
          <EvalScorecard />
        </section>

        {/* Production Roadmap & Auth Clarity */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-card p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[1.15rem] font-semibold">Production GSTN Path: ASP-over-GSP</h2>
              <SimBadge />
            </div>
            <p className="text-[0.92rem] leading-relaxed text-ink-2">
              Direct GST Suvidha Provider (GSP) empanelment requires dedicated MPLS leased lines, CERT-In audits, and ₹5 Cr+ net-worth thresholds. In production, Lekha operates as an <b>Application Service Provider (ASP)</b> connecting through an empanelled GSP via GSTN&apos;s standard <b>Manage API Access</b> owner-authorized session flow.
            </p>
            <ul className="space-y-1.5 text-[0.88rem] text-ink-2">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-safe" />Taxpayer enables API Access once on the GST portal for Lekha&apos;s partner GSP.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-safe" />Swappable portal adapter in <code className="mono">src/portal/</code> replaces mock GSTR-1/2B/3B/IMS calls with GSP endpoints cleanly.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-safe" />All hackathon demos explicitly display the dashed SIMULATED MOCK GST PORTAL badge.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-card p-6 space-y-3">
            <h2 className="text-[1.15rem] font-semibold">4-Digit Lekha PIN vs. Statutory GSTN Auth</h2>
            <p className="text-[0.92rem] leading-relaxed text-ink-2">
              A 4-digit PIN (e.g., unified Demo PIN <code className="mono font-semibold text-ink">2468</code>) is <b>not</b> a substitute for government cryptographic filing credentials. They serve two distinct layers:
            </p>
            <ul className="space-y-1.5 text-[0.88rem] text-ink-2">
              <li className="flex gap-2"><Lock className="mt-0.5 size-4 shrink-0 text-mark" /><span><b>Lekha 4-Digit PIN</b>: Internal app &amp; JanAI Café kiosk consent guard. Prevents silent uploads, supplier reminders, blocked-credit overrides, or JanAI operator submissions without owner confirmation (5 wrong attempts lock for 15 min).</span></li>
              <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-safe" /><span><b>Statutory GSTN Filing</b>: Live production submissions execute only with taxpayer <b>GSTN MFA + registered OTP / EVC / DSC</b>, never with a standalone 4-digit app PIN.</span></li>
            </ul>
            <div className="border-t border-line pt-3">
              <WhatsAppWhy id="judges-wa-why" trigger="link" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
