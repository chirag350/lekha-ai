"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { FileSpreadsheet, Lock } from "lucide-react";
import { Chip } from "@/components/brand";

// Numbers from the labelled demo business (November 2026), computed by the same tested code.
const SALES = ["MH/0412", "MH/0413", "MH/0414", "MH/0415", "MH/0416", "MH/0417", "MH/0418", "MH/0419", "MH/0420"];
const LINES = [
  { k: "sales", v: "₹3,02,300", bills: SALES },
  { k: "collected", v: "₹53,664", bills: SALES },
  { k: "credit", v: "₹50,967", bills: ["SCD/1184", "KST-2291", "ME-0457", "SPS/903", "BP-6610", "SCD/1231"] },
  { k: "waiting", v: "₹14,292", bills: ["DPH/26/772", "RHW/3321", "KST-2340"] },
] as const;

export function ReturnDemo() {
  const t = useTranslations("ret");
  const [hot, setHot] = useState<string | null>("credit");
  const active = LINES.find((l) => l.k === hot);
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-5">
        <h3 className="display text-[clamp(2.2rem,4.4vw,3.5rem)]">{t("title")}</h3>
        <p className="mt-5 max-w-md text-[1.15rem] leading-relaxed text-ink-2">{t("sub")}</p>
      </div>
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-2xl bg-card shadow-[var(--shadow)] ring-1 ring-line">
          <div className="band flex items-center justify-between gap-3 px-5 py-3">
            <span className="inline-flex items-center gap-2 font-medium"><FileSpreadsheet className="size-[18px] opacity-70" strokeWidth={1.75} />GSTR-3B · {t("draft")}</span>
            <Chip tone="blue">{t("draft_chip")}</Chip>
          </div>
          <ul>
            {LINES.map((l) => (
              <li key={l.k}>
                <button onMouseEnter={() => setHot(l.k)} onFocus={() => setHot(l.k)} onClick={() => setHot(l.k)} aria-pressed={hot === l.k}
                  className={`flex min-h-14 w-full items-center justify-between gap-4 border-b border-line px-5 py-3.5 text-left transition-colors duration-150 ${hot === l.k ? "bg-blue-soft/70" : "hover:bg-ground"}`}>
                  <span className="text-[1.05rem] text-ink-2">{t(l.k)}</span>
                  <span className={`amount text-[1.6rem] ${l.k === "waiting" ? "text-risk" : ""}`}>{l.v}</span>
                </button>
              </li>
            ))}
            <li className="band flex items-center justify-between gap-4 px-5 py-4">
              <span className="text-[1.05rem] font-medium">{t("cash")}</span>
              <span className="amount text-[2.1rem]">₹2,697</span>
            </li>
          </ul>
          <div className="flex min-h-[4.5rem] flex-wrap items-center gap-2 bg-card px-5 py-4" aria-live="polite">
            <span className="mr-1 text-[0.875rem] text-ink-3">{active ? `${active.bills.length} ${t("bills")}:` : t("hover")}</span>
            {active?.bills.map((b, i) => <span key={`${hot}-${b}`} style={{ "--i": Math.min(i, 6) } as React.CSSProperties} className="enter mono rounded-md bg-ground px-2 py-1 text-[0.8rem] text-ink-2 ring-1 ring-line">{b}</span>)}
            <span className="ml-auto inline-flex min-h-10 items-center gap-2 rounded-xl bg-safe px-4 text-[0.95rem] font-medium text-white"><Lock className="size-4" strokeWidth={1.75} />{t("approve")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
