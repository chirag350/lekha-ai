"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Lock } from "lucide-react";
import { Tile, Tray } from "./Tile";

// Numbers from the labelled demo business (November 2026), computed by the same tested code.
const SALES = ["MH/0412", "MH/0413", "MH/0414", "MH/0415", "MH/0416", "MH/0417", "MH/0418", "MH/0419", "MH/0420"];
const LINES = [
  { k: "sales", v: "₹3,02,300", bills: SALES },
  { k: "collected", v: "₹53,664", bills: SALES },
  { k: "credit", v: "₹50,967", bills: ["SCD/1184", "KST-2291", "ME-0457", "SPS/903", "BP-6610", "SCD/1231"] },
  { k: "waiting", v: "₹14,292", bills: ["DPH/26/772", "RHW/3321", "KST-2340"] },
] as const;

export function ReturnDemo({ className = "" }: { className?: string }) {
  const t = useTranslations("ret");
  const [hot, setHot] = useState<string>("credit");
  const active = LINES.find((l) => l.k === hot);
  return (
    <Tile title={t("title")} sub={t("sub")} className={className}>
      <Tray className="bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-ground px-4 py-2.5 text-[0.85rem]">
          <span className="font-medium">GSTR-3B</span><span className="text-ink-3">{t("draft")}</span>
        </div>
        <ul>
          {LINES.map((l) => (
            <li key={l.k}>
              <button onMouseEnter={() => setHot(l.k)} onFocus={() => setHot(l.k)} onClick={() => setHot(l.k)} aria-pressed={hot === l.k}
                className={`flex min-h-12 w-full items-center justify-between gap-4 border-b border-line px-4 py-2.5 text-left transition-colors duration-150 ${hot === l.k ? "bg-mark-soft" : "hover:bg-ground"}`}>
                <span className="text-[0.98rem] text-ink-2">{t(l.k)}</span>
                <span className={`amount text-[1.35rem] ${l.k === "waiting" ? "text-risk" : ""}`}>{l.v}</span>
              </button>
            </li>
          ))}
          <li className="band flex items-center justify-between gap-4 px-4 py-3.5">
            <span className="font-medium">{t("cash")}</span>
            <span className="amount text-[1.8rem]">₹2,697</span>
          </li>
        </ul>
        <div className="flex min-h-[3.75rem] flex-wrap items-center gap-1.5 px-4 py-3" aria-live="polite">
          <span className="mr-1 text-[0.82rem] text-ink-3">{active ? `${active.bills.length} ${t("bills")}:` : t("hover")}</span>
          {active?.bills.map((b, i) => <span key={`${hot}-${b}`} style={{ "--i": Math.min(i, 6) } as React.CSSProperties} className="enter mono rounded-md bg-ground px-1.5 py-0.5 text-[0.76rem] text-ink-2 ring-1 ring-line">{b}</span>)}
        </div>
      </Tray>
      <span className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full bg-safe px-5 text-[0.95rem] font-medium text-white"><Lock className="size-4" strokeWidth={1.75} />{t("approve")}</span>
    </Tile>
  );
}
