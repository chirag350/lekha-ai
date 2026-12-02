"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Send, ShieldCheck } from "lucide-react";
import { Stamp, WhatsAppIcon } from "@/components/brand";

const ROWS = [
  { s: "Shree Cement Distributors", b: "SCD/1184", c: "₹11,520", st: "safe" },
  { s: "Kaveri Steel Traders", b: "KST-2291", c: "₹15,930", st: "safe" },
  { s: "Deccan Paints & Hardware", b: "DPH/26/772", c: "₹9,720", st: "risk" },
  { s: "Raj Hardware Wholesale", b: "RHW/3321", c: "₹2,808", st: "risk" },
  { s: "Nandi Agro Suppliers", b: "NAS/0917", c: "₹1,800", st: "unchecked" },
] as const;

export function CreditGuard() {
  const t = useTranslations("credit");
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-5 lg:pt-6">
        <h3 className="display text-[clamp(2.2rem,4.4vw,3.5rem)]">{t("title")}</h3>
        <p className="mt-5 max-w-md text-[1.15rem] leading-relaxed text-ink-2">{t("sub")}</p>
        <p className="mt-6 max-w-md border-l-0 text-[1rem] text-ink-3">{t("honest")}</p>
      </div>
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-2xl bg-sheet shadow-[0_8px_24px_rgb(27_32_69/0.08)] ring-1 ring-line">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
            <span className="inline-flex items-center gap-2 font-medium"><ShieldCheck className="size-[18px] text-ink-3" strokeWidth={1.5} />Credit Guard</span>
            <span className="text-[0.875rem] text-ink-3">November 2026</span>
          </div>
          <div className="hidden grid-cols-[1.6fr_1fr_0.8fr_1fr] gap-3 border-b border-margin/40 px-5 py-2.5 sm:grid">
            <span className="colhead">{t("supplier")}</span><span className="colhead">{t("bill")}</span><span className="colhead text-right">{t("amount")}</span><span className="colhead text-right">{t("status")}</span>
          </div>
          <ul>
            {ROWS.map((r, i) => (
              <li key={r.b} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-b border-[var(--rule-strong)] px-5 py-3.5 sm:grid-cols-[1.6fr_1fr_0.8fr_1fr]">
                <span>{r.s}</span>
                <span className="order-3 text-[0.9rem] text-ink-3 sm:order-none">{r.b}</span>
                <span className="tnum order-2 text-right font-medium sm:order-none">{r.c}</span>
                <motion.span className="order-4 inline-block justify-self-end text-right sm:order-none"
                  initial={{ opacity: 0, scale: 1.4, rotate: -10 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true, margin: "-20% 0px" }}
                  transition={{ type: "spring", duration: 0.35, bounce: 0.15, delay: 0.15 + i * 0.12 }}>
                  <Stamp tone={r.st === "safe" ? "leaf" : r.st === "risk" ? "risk" : "ink"} tilt={r.st === "risk" ? -4 : -2} className="text-[0.72rem]">{t(r.st)}</Stamp>
                </motion.span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div>
              <div className="text-[0.875rem] text-ink-3">{t("risk")}</div>
              <div className="headline tnum text-[2rem] text-risk">₹12,528</div>
            </div>
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open}
              className="press inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 font-medium text-paper hover:bg-ink-2">
              <Send className="size-4" strokeWidth={1.5} />{t("remind")}
            </button>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                <div className="bg-[var(--wa-wall)] px-5 py-5">
                  <div className="ml-auto max-w-md rounded-2xl rounded-br-md bg-[var(--wa-out)] px-4 py-3 text-[0.98rem] leading-relaxed shadow-sm">
                    {t("reminder")}
                    <div className="mt-1 flex items-center justify-end gap-1 text-xs text-ink-3"><WhatsAppIcon className="size-3.5 text-wa" />Deccan Paints & Hardware</div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
