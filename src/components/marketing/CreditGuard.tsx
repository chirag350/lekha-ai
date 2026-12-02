"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { ChevronDown, Send, ShieldCheck } from "lucide-react";
import { Chip } from "@/components/brand";

const ROWS = [
  { s: "Shree Cement Distributors", b: "SCD/1184", c: "₹11,520", st: "safe" },
  { s: "Kaveri Steel Traders", b: "KST-2291", c: "₹15,930", st: "safe" },
  { s: "Deccan Paints & Hardware", b: "DPH/26/772", c: "₹9,720", st: "risk" },
  { s: "Raj Hardware Wholesale", b: "RHW/3321", c: "₹2,808", st: "risk" },
  { s: "Nandi Agro Suppliers", b: "NAS/0917", c: "₹1,800", st: "unchecked" },
] as const;
const TONE = { safe: "safe", risk: "risk", unchecked: "ink" } as const;

export function CreditGuard() {
  const t = useTranslations("credit");
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-5">
        <h3 className="display text-[clamp(2.2rem,4.4vw,3.5rem)]">{t("title")}</h3>
        <p className="mt-5 max-w-md text-[1.15rem] leading-relaxed text-ink-2">{t("sub")}</p>
        <p className="mt-6 max-w-md text-[1rem] text-ink-3">{t("honest")}</p>
      </div>
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-2xl bg-card shadow-[var(--shadow)] ring-1 ring-line">
          <div className="band flex items-center justify-between gap-3 px-5 py-3">
            <span className="inline-flex items-center gap-2 font-medium"><ShieldCheck className="size-[18px] opacity-70" strokeWidth={1.75} />{t("panel")}</span>
            <span className="text-[0.875rem] text-band-ink/70">{t("month")}</span>
          </div>
          <ul className="divide-y divide-line">
            {ROWS.map((r) => (
              <li key={r.b} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 px-5 py-3.5 sm:grid-cols-[1fr_auto_7rem]">
                <div className="min-w-0">
                  <div className="truncate font-medium">{r.s}</div>
                  <div className="mono text-[0.8rem] text-ink-3">{r.b}</div>
                </div>
                <span className={`amount text-right text-[1.15rem] ${r.st === "risk" ? "text-risk" : ""}`}>{r.c}</span>
                <span className="col-span-2 sm:col-span-1 sm:justify-self-end"><Chip tone={TONE[r.st]}>{t(r.st)}</Chip></span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line bg-risk-soft/50 px-5 py-4">
            <div>
              <div className="text-[0.875rem] text-ink-2">{t("risk")}</div>
              <div className="amount mt-1 text-[2.25rem] text-risk">₹12,528</div>
            </div>
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open}
              className="press inline-flex min-h-11 items-center gap-2 rounded-xl bg-band px-4 font-medium text-band-ink hover:bg-band-2">
              <Send className="size-4" strokeWidth={1.75} />{t("remind")}
              <ChevronDown className={`size-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
            </button>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                <div className="border-t border-line px-5 py-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[0.875rem] text-ink-3">
                    <span>{t("to")}: <span className="font-medium text-ink">Deccan Paints & Hardware</span></span>
                    <Chip tone="amber">{t("preview")}</Chip>
                  </div>
                  <p className="mt-3 rounded-xl bg-ground px-4 py-3 text-[1rem] leading-relaxed">{t("reminder")}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
