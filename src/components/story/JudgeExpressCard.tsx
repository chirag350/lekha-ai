"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, Cpu, LineChart, ShieldAlert, Store } from "lucide-react";
import type { EvalSnapshot } from "@/evals/snapshot";

function evalBullets(snap?: EvalSnapshot | null): string[] {
  if (!snap) {
    return [
      "Run `pnpm eval` to populate live scorecard metrics in evals/results/latest.json.",
      "Vitest Tax Core + Seed Invariants: 100% deterministic pass across GST 3B/1, IMS, e-way, and seed balance math.",
    ];
  }
  const by = new Map(snap.results.map((r) => [r.suite, r]));
  const br = by.get("bills.read"), ra = by.get("rules.answers"), g = by.get("gauntlet"), nm = by.get("notices.math");
  return [
    br?.metrics?.["field accuracy"]
      ? `50-Bill OCR Eval (${br.status.toUpperCase()}): ${br.metrics["field accuracy"]} field accuracy · p50 ${br.metrics["read time p50"]} · p95 ${br.metrics["read time p95"]}${br.metrics["faded/blurry catch rate"] ? ` · Faded catch ${br.metrics["faded/blurry catch rate"]}` : ""}.`
      : "50-Bill OCR Eval: Run pnpm eval with LLM keys for live vision accuracy & p95 latency.",
    ra?.metrics?.["trap refusal"]
      ? `30-Question Rules Eval (${ra.status.toUpperCase()}): ${ra.metrics.correct} correct · ${ra.metrics["trap refusal"]} out-of-library traps abstained (sure: false).`
      : "30-Question Rules Eval: Grounded in GST + MSME rules with 6 out-of-library abstention traps.",
    `Offline Guardrails: Gauntlet ${g?.metrics?.caught ?? "—"} · Notice Math ${nm?.metrics?.correct ?? "—"} · Vitest Seed-Reconciliation Invariants passing.`,
  ];
}

const TABS = [
  {
    id: "problem",
    label: "1. Problem & Field Case",
    title: "Real field interviews + ₹20,000 FSSAI shock",
    summary: "Small Indian businesses don't struggle only with GST—compliance notices sit across FSSAI/FoSCoS, TRACES TDS, ESI/PF, municipal licences, and MSME 43B(h) supplier dues.",
    bullets: [
      "Campus canteen operator & hostel mess manager interviewed firsthand (campus/city kept private): skipped FSSAI annual Form D-1 assuming ₹0 revenue needed nothing → compounded into a ₹20,000 fine.",
      "Under April 2026 FSSAI perpetual licences, missed FoSCoS annual fees trigger deemed suspension, while late Form D-1 adds ₹100/day capped at 5× annual fee.",
      "Simulated Vijaya Precision Works demo tracks ₹54,000 frozen supplier credit, ₹3,825 s.17(5) lunch blocking, ₹1,80,000 highway e-way penalty risk, and TRACES + DRC-01C mail.",
    ],
    cta: { href: "/demo?as=canteen", label: "Inspect Annapoorna Canteen (FSSAI Demo)" },
  },
  {
    id: "arch",
    label: "2. Live Architecture",
    title: "7 Lyzr AI Agents + Deterministic TypeScript Engine",
    summary: "AI reads unstructured bills, voice notes (EN/HI/KN), and emails. Tested integer TypeScript executes every tax slab, date, threshold, and PIN check.",
    bullets: [
      "7 Lyzr Studio agents: Router, Dual-Pass Reader & Verifier (for images; PDFs run direct llm.ts vision), Intake (text sales), Rules (RAG), Notice Triage, and hi@lekhaai.xyz Inbox (vendor PDFs + notices).",
      "3 former prose-wrapper agents (Credit Guard, Truck Shield, Returns) were retired into strict deterministic TypeScript + localized templates so LLMs never misquote rupees.",
      "4-digit Lekha PIN guards internal kiosk/app audit consent; production GSTN filing follows ASP-over-GSP integration with mandatory GSTN MFA + OTP/EVC/DSC.",
    ],
    cta: { href: "/judges", label: "Open /judges Architecture" },
  },
  {
    id: "evals",
    label: "3. Published Evals",
    title: "Measured accuracy, zero hallucinated citations",
    summary: "Every tax invariant, rule refusal trap, notice triage case, and seed reconciliation runs in automated CI suites.",
    bullets: [
      "Vitest Tax Core + Seed Invariants: 100% deterministic pass across GST 3B/1, IMS Accept/Reject/Pending, e-way 180-day blocks, and demo balance math.",
      "6/6 Out-of-Library Refusal Traps: Rules agent sets sure: false and directs owners to a qualified CA instead of guessing state/custom rules.",
      "Dual-Pass Vision + Sarvam Bulbul v4 Static Story Audio: Zero real-time TTS API calls on /story; pre-normalized spoken numbers and dates.",
    ],
    cta: { href: "/evals", label: "View Full /evals Scorecard" },
  },
  {
    id: "model",
    label: "4. Business Model",
    title: "Direct-to-MSME: ₹0 Free & ₹400/mo Unlimited Pro",
    summary: "No accountant portals or referral bounties—clean self-serve MSME compliance with 1-click CA Compliance Pack exports whenever needed.",
    bullets: [
      "Free Plan (₹0/mo): Up to 10 bills/month, full compliance calendar, basic deadline reminders, and plain-language compliance Q&A.",
      "Lekha Pro (₹400/mo, or ₹350/mo billed yearly = ₹4,200/yr): Strictly unlimited bills (no fair-use cap), EN/HI/KN voice, hi@lekhaai.xyz bill & notice forwarding, 2026 IMS tracking, and Tally/Excel/JSON export.",
      "Demo businesses live now: Vijaya Precision Works (/demo?as=owner), Manjunath Hardware (/demo), Annapoorna Canteen (/demo?as=canteen) — Demo PIN: 2468.",
    ],
    cta: { href: "/demo?as=owner", label: "Open Vijaya Shop Demo (PIN 2468)" },
  },
] as const;

const ICONS = {
  problem: ShieldAlert,
  arch: Cpu,
  evals: LineChart,
  model: BookOpenCheck,
} as const;

/** Compact 90-second interactive executive briefing for hurried hackathon judges. */
export function JudgeExpressCard({ dark = false, snap }: { dark?: boolean; snap?: EvalSnapshot | null }) {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("problem");
  const cur = TABS.find((t) => t.id === active) ?? TABS[0];
  const Icon = ICONS[cur.id];
  const bullets = cur.id === "evals" ? evalBullets(snap) : cur.bullets;

  return (
    <section
      aria-label="90-Second Judge Express Summary"
      className={
        dark
          ? "rounded-2xl border border-white/15 bg-white/[0.06] p-4 sm:p-5 text-[var(--room-ink)] backdrop-blur-sm"
          : "rounded-2xl border border-line bg-card p-5 shadow-[var(--shadow-sm)] text-ink"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-mark px-2.5 py-0.5 text-[0.72rem] font-bold uppercase tracking-wider text-ink">
            90-Second Judge Express
          </span>
          <span className={`text-[0.82rem] ${dark ? "text-[var(--room-ink-2)]" : "text-ink-2"}`}>
            Executive overview before the full story
          </span>
        </div>
        <div className="flex items-center gap-3 text-[0.82rem]">
          <Link href="/judges" className={`underline underline-offset-2 ${dark ? "text-mark" : "text-blue"}`}>/judges</Link>
          <Link href="/evals" className={`underline underline-offset-2 ${dark ? "text-mark" : "text-blue"}`}>/evals</Link>
          <a href="/demo?as=owner" className={`inline-flex items-center gap-1 font-medium underline underline-offset-2 ${dark ? "text-mark" : "text-blue"}`}>
            <Store className="size-3.5" />Live Demo
          </a>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Judge Express sections">
        {TABS.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActive(t.id)}
              className={`press rounded-full px-3 py-1.5 text-[0.82rem] font-medium transition-colors ${
                on
                  ? "bg-mark text-ink"
                  : dark
                    ? "bg-white/8 text-[var(--room-ink-2)] hover:bg-white/14"
                    : "bg-ground text-ink-2 hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3.5" role="tabpanel">
        <div className="flex items-center gap-2 text-[0.98rem] font-semibold">
          <Icon className="size-4 shrink-0 text-mark" />
          <span>{cur.title}</span>
        </div>
        <p className={`mt-1 text-[0.86rem] leading-relaxed ${dark ? "text-[var(--room-ink-2)]" : "text-ink-2"}`}>
          {cur.summary}
        </p>
        <ul className={`mt-2.5 space-y-1.5 text-[0.82rem] leading-snug ${dark ? "text-[var(--room-ink-2)]" : "text-ink-2"}`}>
          {bullets.map((b, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-mark" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3.5">
          <Link
            href={cur.cta.href}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.82rem] font-medium ${
              dark ? "bg-white/12 text-mark hover:bg-white/18" : "bg-band text-band-ink hover:bg-band-2"
            }`}
          >
            {cur.cta.label}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
