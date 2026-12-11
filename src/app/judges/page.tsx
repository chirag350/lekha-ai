import Link from "next/link";
import { ArrowRight, CheckCircle2, Cpu, Database, FileSpreadsheet, Lock, ShieldCheck } from "lucide-react";
import { Chip, SimBadge, Wordmark } from "@/components/brand";
import { EvalScorecard } from "@/components/EvalScorecard";
import { WhatsAppWhy } from "@/components/WhatsAppNote";
import { LIBRARY } from "@/compliance/library";
import { RULES } from "@/gst/rules-data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Technical notes — Lekha.ai",
  description: "How Lekha reads bills, checks tax and prepares filings.",
};

const LYZR_AGENTS = [
  {
    name: "1. Router",
    id: "router",
    role: "Find the right task",
    detail: "Reads messages in English, Hindi and Kannada and sends them to the right tool.",
  },
  {
    name: "2. Reader",
    id: "reader",
    role: "Read bill images",
    detail: "Reads details from bill photos. PDFs go straight to the vision model so scanned pages never read blank.",
  },
  {
    name: "3. Verifier",
    id: "verifier",
    role: "Check the bill again",
    detail: "Independently checks the bill number, GSTIN, date and totals. Asks the owner to confirm any mismatch.",
  },
  {
    name: "4. Intake",
    id: "intake",
    role: "Create a sale bill from text",
    detail: "Turns a typed or spoken sale description into structured invoice fields without guessing.",
  },
  {
    name: "5. Compliance Rules",
    id: "rules",
    role: "Answer questions from rules",
    detail: `Searches ${RULES.length} dated statutory rules across GST, income tax, TDS, PF/ESI, FSSAI and licences. Cites sources or says "not sure".`,
  },
  {
    name: "6. Notice Triage",
    id: "noticeTriage",
    role: "Explain notices",
    detail: "Summarises DRC-01B, DRC-01C and ASMT-10 notices using code-computed gaps and drafts a reply for review.",
  },
  {
    name: "7. Compliance Inbox",
    id: "inbox",
    role: "Read email and attachments",
    detail: "Finds deadlines in forwarded notices, closes tasks when proof arrives, and sends attached vendor bills for checking.",
  },
] as const;

const DETERMINISTIC_MODULES = [
  {
    was: "Tax credit & IMS",
    now: "ims.ts · blocked.ts · vendor.ts · payment.ts",
    why: "Computes eligible ITC, s.17(5) blocks, Rule 37 180-day reversals, 2026 IMS states and supplier filing scores in integer paise.",
  },
  {
    was: "E-way bills",
    now: "eway.ts · penalty.ts · bilingual driver links",
    why: "Enforces the 180-day document age limit, Rule 138(10) validity, 8-hour extension window and s.129 exposure.",
  },
  {
    was: "GST returns & calendar",
    now: `returns.ts · qrmp.ts · ${LIBRARY.length} statutory items`,
    why: "Builds GSTR-1 and GSTR-3B (s.49 / Rule 88A set-off) and schedules recurring tax, payroll and licence due dates.",
  },
] as const;

export default async function JudgesPage() {
  return (
    <div className="min-h-dvh bg-ground text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-ground/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Lekha.ai home"><Wordmark /></Link>
          <nav className="flex flex-wrap items-center gap-3 text-[0.9rem] font-medium sm:gap-5">
            <Link href="/" className="text-ink-2 hover:text-ink">Home</Link>
            <Link href="/story" className="text-ink-2 hover:text-ink">The story</Link>
            <Link href="/evals" className="text-ink-2 hover:text-ink">Test results</Link>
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
            How Lekha works
          </h1>
          <p className="text-[1.08rem] leading-relaxed text-ink-2">
            How Lekha reads bills, checks GST and handles approvals.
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
              Bill reading and tax checks
            </h2>
            <p className="mt-1 text-[0.98rem] text-ink-2">
              Lekha uses seven Lyzr agents to read documents and answer questions. Tax calculations run in TypeScript.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <h3 className="flex items-center gap-2 text-[1.02rem] font-semibold">
                <Cpu className="size-4 text-blue" /> Lyzr agents
              </h3>
              <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                {LYZR_AGENTS.map((a) => (
                  <div key={a.id} className="p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold">
                        {a.name}{" "}
                        <code className="mono ml-1 rounded bg-ground px-1.5 py-0.5 text-[0.76rem] font-normal text-ink-3">{a.id}</code>
                      </span>
                      <span className="rounded-full bg-blue-soft px-2.5 py-0.5 text-[0.75rem] font-medium text-blue">{a.role}</span>
                    </div>
                    <p className="mt-1 text-[0.88rem] leading-relaxed text-ink-2">{a.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <h3 className="flex items-center gap-2 text-[1.02rem] font-semibold">
                <ShieldCheck className="size-4 text-safe" /> Tax calculations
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
            { Icon: Cpu, t: "Bill reading", d: "Lekha uses Lyzr, OpenRouter and Gemini to process bills and messages." },
            { Icon: Database, t: "Web app and storage", d: "The web app uses Next.js and React. Postgres stores records and QStash retries jobs." },
            { Icon: FileSpreadsheet, t: "Voice and downloads", d: "Sarvam handles voice in English, Hindi and Kannada. Download Tally, Excel and GSTR-1 files for your accountant." },
            { Icon: Lock, t: "Review and approval", d: "Routine bills can save automatically. Use Edit or Undo to make changes. Lekha sends uncertain questions to you for review." },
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
              <h2 className="text-[1.15rem] font-semibold">Planned GST portal connection</h2>
              <SimBadge />
            </div>
            <p className="text-[0.92rem] leading-relaxed text-ink-2">
              Lekha plans to connect to the GST portal through an authorised GST Suvidha Provider (GSP).
            </p>
            <ul className="space-y-1.5 text-[0.88rem] text-ink-2">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-safe" />The owner would grant access using Manage API Access on the GST portal.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-safe" />The connection would cover returns and supplier bill checks.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-safe" />The demo uses a practice portal.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-card p-6 space-y-3">
            <h2 className="text-[1.15rem] font-semibold">Lekha approval and GST portal sign-in</h2>
            <p className="text-[0.92rem] leading-relaxed text-ink-2">
              Use your Lekha PIN to approve an action in the app. Real filing also requires GST portal authorisation.
            </p>
            <ul className="space-y-1.5 text-[0.88rem] text-ink-2">
              <li className="flex gap-2"><Lock className="mt-0.5 size-4 shrink-0 text-mark" /><span><b>Lekha PIN</b> approves actions like supplier reminders and café uploads.</span></li>
              <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-safe" /><span><b>GST portal</b> uses its own sign-in and filing checks, including OTP, EVC or a digital signature.</span></li>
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
