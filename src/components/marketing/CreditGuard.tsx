"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { Send } from "lucide-react";
import { Chip } from "@/components/brand";
import { Tile, Tray } from "./Tile";

const ROWS = [
  { s: "Hosur Castings", b: "HC/26/412", c: "₹54,000", st: "risk" },
  { s: "Shakti Steel Stockists", b: "SSS/2211", c: "₹21,600", st: "safe" },
  { s: "Peenya Tools & Inserts", b: "PTI/889", c: "₹6,570", st: "safe" },
  { s: "Kaveri Lubricants", b: "KL/3302", c: "₹2,664", st: "safe" },
] as const;
const TONE = { safe: "safe", risk: "risk", unchecked: "ink" } as const;

export function CreditGuard({ className = "" }: { className?: string }) {
  const t = useTranslations("credit");
  const [open, setOpen] = useState(false);
  return (
    <Tile title={t("title")} sub={t("sub")} className={className}>
      <Tray className="bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-ground px-4 py-2.5 text-[0.85rem]">
          <span className="font-medium">{t("panel")}</span>
          <span className="text-ink-3"><span className="sr-only"> · </span>{t("month")}</span>
        </div>
        <ul className="divide-y divide-line">
          {ROWS.map((r) => (
            <li key={r.b} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[1fr_auto_7.5rem]">
              <div className="min-w-0">
                <div className="truncate font-medium">{r.s}</div>
                <div className="mono text-[0.78rem] text-ink-3"><span className="sr-only"> · </span>{r.b}</div>
              </div>
              <span className={`amount text-right text-[1.1rem] ${r.st === "risk" ? "text-risk" : ""}`}>{r.c}</span>
              <span className="col-span-2 sm:col-span-1 sm:justify-self-end"><span className="sr-only"> · </span><Chip tone={TONE[r.st]}>{t(r.st)}</Chip></span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line bg-risk-soft/60 px-4 py-4">
          <div>
            <div className="text-[0.85rem] text-ink-2">{t("risk")}</div>
            <div className="amount mt-1 text-[2.1rem] text-risk">₹54,000</div>
          </div>
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open}
            className="press inline-flex min-h-11 items-center gap-2 rounded-full bg-band px-4 font-medium text-band-ink hover:bg-band-2">
            <Send className="size-4" strokeWidth={1.75} />{t("remind")}
          </button>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
              <div className="border-t border-line px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[0.85rem] text-ink-3">
                  <span>{t("to")}: <span className="font-medium text-ink">Hosur Castings</span></span>
                  <Chip tone="amber">{t("preview")}</Chip>
                </div>
                <p className="mt-3 rounded-xl bg-[var(--wa-out)] px-4 py-3 text-[0.98rem] leading-relaxed">{t("reminder")}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Tray>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mono rounded-md bg-ground-2 px-2 py-0.5 text-[0.74rem] text-ink-3">{t("cite")}</span>
        <span className="text-[0.82rem] text-ink-3">{t("honest")}</span>
      </div>
    </Tile>
  );
}
