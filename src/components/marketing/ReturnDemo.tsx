"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Tile, Tray } from "./Tile";

// Numbers from Demo: Vijaya Precision Works (November 2026), computed by src/gst/returns.ts.
const SALES = ["VPW/201", "VPW/202", "VPW/203", "VPW/204", "VPW/205", "VPW/206", "VPW/207", "VPW/208", "VPW/209"];
const LINES = [
  { k: "sales", v: "₹8,31,200", bills: SALES },
  { k: "collected", v: "₹1,49,616", bills: SALES },
  { k: "credit", v: "₹52,524", bills: ["SSS/2211", "PTI/889", "KL/3302", "SP/774", "SSS/2290", "PTI/931", "SP/802"] },
  { k: "waiting", v: "₹54,000", bills: ["HC/26/412"] },
] as const;

export function ReturnDemo({ className = "" }: { className?: string }) {
  const t = useTranslations("ret");
  const [hot, setHot] = useState<string>("credit");
  const active = LINES.find((l) => l.k === hot);
  return (
    <Tile title={t("title")} sub={t("sub")} className={className}>
      <Tray className="bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-ground px-4 py-2.5 text-[0.85rem]">
          <span className="font-medium">GSTR-3B</span>
          <span className="text-ink-3"><span className="sr-only"> · </span>{t("draft")}</span>
        </div>
        <ul>
          {LINES.map((l) => (
            <li key={l.k}>
              <button onMouseEnter={() => setHot(l.k)} onFocus={() => setHot(l.k)} onClick={() => setHot(l.k)} aria-pressed={hot === l.k}
                className={`flex min-h-12 w-full items-center justify-between gap-4 border-b border-line px-4 py-2.5 text-left transition-colors duration-150 ${hot === l.k ? "bg-mark-soft" : "hover:bg-ground"}`}>
                <span className="text-[0.98rem] text-ink-2">{t(l.k)}</span>
                <span className={`amount text-[1.35rem] ${l.k === "waiting" ? "text-risk" : ""}`}><span className="sr-only"> </span>{l.v}</span>
              </button>
            </li>
          ))}
          <li className="band flex items-center justify-between gap-4 px-4 py-3.5">
            <span className="font-medium">{t("cash")}</span>
            <span className="amount text-[1.8rem]"><span className="sr-only"> </span>₹97,092</span>
          </li>
        </ul>
        <div className="flex min-h-[3.75rem] flex-wrap items-center gap-1.5 px-4 py-3" aria-live="polite">
          <span className="mr-1 text-[0.82rem] text-ink-3">{active ? `${active.bills.length} ${t("bills")}:` : t("hover")}</span>
          {active?.bills.map((b, i) => <span key={`${hot}-${b}`} style={{ "--i": Math.min(i, 6) } as React.CSSProperties} className="enter mono rounded-md bg-ground px-1.5 py-0.5 text-[0.76rem] text-ink-2 ring-1 ring-line">{b}</span>)}
        </div>
      </Tray>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mono rounded-md bg-ground-2 px-2 py-0.5 text-[0.74rem] text-ink-3">{t("cite")}</span>
        <span className="text-[0.82rem] text-ink-3">{t("excluded_note")}</span>
      </div>
      <p className="mt-2 text-[0.86rem] text-ink-3">{t("export_help")}</p>
    </Tile>
  );
}
