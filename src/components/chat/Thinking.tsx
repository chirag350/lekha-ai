"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { LogoMark } from "@/components/brand";
import type { Stage } from "@/channels/types";

export type Step = Stage | "sending" | "working";

/** Lekha at work: what is happening now, what is already done, and a scanning bill while a document is read. */
export function Thinking({ steps, scan = false }: { steps: Step[]; scan?: boolean }) {
  const t = useTranslations("try");
  const [secs, setSecs] = useState(0);
  useEffect(() => { const id = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(id); }, []);
  const now = steps[steps.length - 1] ?? "working";
  const done = steps.slice(0, -1).filter((s) => s !== "sending" && s !== "working");
  return (
    <motion.div role="status" initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="flex max-w-[92%] origin-top-left items-start gap-2">
      <span className="halo mt-0.5 grid shrink-0 rounded-[9px]"><LogoMark size={28} /></span>
      <div className="w-fit min-w-[13rem] rounded-2xl rounded-tl-md bg-ground px-4 py-3">
        {done.length > 0 && (
          <ul className="mb-2 space-y-1">{done.map((s, i) => (
            <li key={`${s}-${i}`} className="flex items-center gap-1.5 text-[0.8rem] text-ink-3"><Check className="size-3.5 shrink-0 text-safe" strokeWidth={2.5} />{t(`stage_${s}`)}</li>
          ))}</ul>
        )}
        <div className="flex items-center gap-3">
          {scan && (
            <span aria-hidden="true" className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-card ring-1 ring-line-strong">
              {[18, 34, 50, 66, 82].map((top, i) => <span key={top} className="absolute left-1.5 h-[3px] rounded-full bg-ground-2" style={{ top: `${top}%`, width: i % 2 ? "50%" : "72%" }} />)}
              <span className="scan absolute inset-x-0 h-2.5 bg-mark/70 mix-blend-multiply" />
            </span>
          )}
          <span className="dots flex shrink-0 items-center gap-1 pt-1" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full bg-ink" />)}</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={now} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.14 }}
              className="shimmer text-[0.92rem] font-medium leading-snug">{t(`stage_${now}`)}…</motion.span>
          </AnimatePresence>
          {secs >= 4 && <span aria-hidden="true" className="tnum ml-auto pl-1 text-[0.75rem] text-ink-3">{secs}s</span>}
        </div>
        {secs >= 20 && <p className="mt-2 max-w-64 text-[0.8rem] leading-snug text-ink-3">{t("long_wait")}</p>}
      </div>
    </motion.div>
  );
}
