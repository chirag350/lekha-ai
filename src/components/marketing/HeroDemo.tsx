"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Check, CheckCheck, Mic, Paperclip, Pause, Play } from "lucide-react";
import { LogoMark } from "@/components/brand";

/**
 * One bill, start to finish: the photo goes in on WhatsApp, Lekha reads it (fields light up in highlighter),
 * checks it, and the credit is safe. Driven by one clock so the rail, the bill and the chat never drift apart.
 * Sample bill; the steps and messages are the live product's.
 */
const STEPS = [0, 2400, 6800, 10400] as const;
const END = 14800;
const OPEN_AT = 1100; // first frame already has the photo sent

// Fields the reader picks out, in reading order, and when each lights up.
const FIELDS = ["supplier", "gstin", "no", "date", "tax", "total"] as const;
type Field = (typeof FIELDS)[number];
const FIELD_AT: Record<Field, number> = { supplier: 2650, gstin: 2950, no: 3200, date: 3450, tax: 3900, total: 4200 };
const CHECK_AT = [7300, 7900, 8500];

type Kind = "photo" | "typing" | "card" | "yes" | "credit" | "added";
const MSGS: { id: string; at: number; until?: number; side: "in" | "out"; kind: Kind }[] = [
  { id: "photo", at: 300, side: "out", kind: "photo" },
  { id: "ty1", at: 2600, until: 4400, side: "in", kind: "typing" },
  { id: "card", at: 4400, side: "in", kind: "card" },
  { id: "yes", at: 6000, side: "out", kind: "yes" },
  { id: "ty2", at: 6900, until: 8600, side: "in", kind: "typing" },
  { id: "credit", at: 8600, side: "in", kind: "credit" },
  { id: "added", at: 10900, side: "in", kind: "added" },
];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 4);
const inr = (n: number) => n.toLocaleString("en-IN");

function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function HeroDemo() {
  const t = useTranslations("demo");
  const reduce = useReducedMotion();
  const [now, setNow] = useState(OPEN_AT);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef(OPEN_AT);

  // Pause while off screen or in a background tab.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    const vis = () => setVisible(!document.hidden && el.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, []);

  const running = playing && visible && !reduce;
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let raf = 0;
    const tick = (ts: number) => {
      clock.current += ts - last;
      last = ts;
      if (clock.current > END) clock.current = 0;
      setNow(clock.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  // Under reduced motion nothing plays: each step shows its finished state, starting on the last one.
  const [picked, setPicked] = useState(3);
  const shown = reduce ? (STEPS[picked + 1] ?? END) - 1 : now;
  const step = STEPS.findLastIndex((s) => shown >= s);

  const jump = useCallback((i: number) => {
    setPicked(i);
    clock.current = STEPS[i];
    setNow(STEPS[i]);
  }, []);

  const lit = (f: Field) => shown >= FIELD_AT[f];
  const scanning = shown >= 2400 && shown < 4500;
  const scanY = clamp((shown - 2400) / 2000);
  const read = FIELDS.filter(lit).length;
  const credit = Math.round(11520 * easeOut(clamp((shown - 10500) / 1100)));
  const done = step === 3;

  return (
    <div ref={root} className="relative overflow-hidden rounded-[28px] bg-band text-band-ink shadow-[var(--shadow-lg)]" role="region" aria-label={t("label")}>
      {/* soft light on the counter */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-32 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_216_74/0.13),transparent)]" />

      <div className="relative grid gap-6 p-4 pb-2 sm:p-7 sm:pb-3 md:grid-cols-[minmax(0,1fr)_17.5rem] md:gap-0">
        {/* ---------- The bill ---------- */}
        <div className="relative flex min-h-[27rem] items-start justify-center pt-5 md:items-center md:justify-start md:pr-2 md:pt-0">
          <motion.div
            animate={{ rotate: done ? -1 : -2.5, scale: done ? 0.97 : 1, opacity: done ? 0.55 : 1 }}
            transition={{ type: "spring", duration: 0.7, bounce: 0 }}
            className="relative w-full max-w-[340px] origin-bottom-left select-none rounded-[6px] bg-[#fffef9] px-5 pb-5 pt-4 text-[#1d1f1c] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7),0_2px_0_rgb(0_0_0/0.04)]"
            aria-hidden="true"
          >
            {/* paper fold */}
            <div className="pointer-events-none absolute inset-x-0 top-[46%] h-8 bg-gradient-to-b from-black/[0.035] to-transparent" />
            <div className="flex items-start justify-between gap-3 border-b border-[#1d1f1c]/15 pb-3">
              <div className="min-w-0">
                <Mark on={lit("supplier")} className="text-[0.95rem] font-bold leading-tight tracking-[-0.01em]">Shree Cement Distributors</Mark>
                <div className="mt-0.5 text-[0.62rem] text-[#1d1f1c]/60">Gokul Road, Hubballi 580030</div>
                <div className="mt-1 text-[0.62rem]">GSTIN <Mark on={lit("gstin")} className="font-mono font-medium">29AABCS7741K1Z2</Mark></div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[0.6rem] font-bold tracking-[0.12em]">{t("invoice")}</div>
                <div className="mt-1 text-[0.62rem]">No. <Mark on={lit("no")} className="font-mono font-medium">SCD/1184</Mark></div>
                <div className="mt-0.5 text-[0.62rem]">Date <Mark on={lit("date")} className="font-mono">03-11-2026</Mark></div>
              </div>
            </div>
            <div className="mt-2.5 text-[0.6rem] text-[#1d1f1c]/60">{t("bill_to")}: <span className="font-medium text-[#1d1f1c]">Manjunath Hardware, Hubballi</span></div>

            <div className="mt-3 grid grid-cols-[1fr_auto_auto] gap-x-3 border-y border-[#1d1f1c]/15 py-1.5 text-[0.56rem] font-semibold uppercase tracking-[0.06em] text-[#1d1f1c]/55">
              <span>Item</span><span>HSN</span><span className="text-right">Amount</span>
            </div>
            <div className="grid grid-cols-[1fr_auto_auto] gap-x-3 py-2 text-[0.66rem]">
              <span><span className="font-medium">{t("item")}</span><br /><span className="text-[#1d1f1c]/60">{t("qty")}</span></span>
              <span className="font-mono">2523</span>
              <span className="text-right font-mono">64,000.00</span>
            </div>

            <div className="ml-auto mt-1 w-[62%] space-y-1 border-t border-[#1d1f1c]/15 pt-2 text-[0.64rem]">
              <Row k={t("taxable")} v="64,000.00" />
              <Mark on={lit("tax")} block>
                <Row k="CGST 9%" v="5,760.00" />
                <Row k="SGST 9%" v="5,760.00" />
              </Mark>
              <div className="border-t border-[#1d1f1c]/25 pt-1">
                <Mark on={lit("total")} block><Row k={t("total")} v="₹75,520.00" bold /></Mark>
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <span className="text-[0.55rem] text-[#1d1f1c]/50">E. &amp; O.E.</span>
              <span className="text-right text-[0.55rem] text-[#1d1f1c]/60">
                <svg viewBox="0 0 80 22" className="ml-auto h-5 w-16" fill="none"><path d="M2 16c6-9 10-12 12-8s-3 9 2 7 7-12 11-9-1 9 4 7 6-6 10-5 3 5 8 3 12-6 26-5" stroke="#23408e" strokeWidth="1.4" strokeLinecap="round" /></svg>
                for Shree Cement Distributors
              </span>
            </div>

            {/* the reading beam */}
            <div className="pointer-events-none absolute inset-x-0 h-14 -translate-y-full transition-opacity duration-200"
              style={{ top: `${scanY * 100}%`, opacity: scanning && scanY < 1 ? 1 : 0, background: "linear-gradient(to bottom, transparent, rgb(255 216 74 / 0.28))" }}>
              <div className="absolute inset-x-0 bottom-0 h-[2px] bg-mark shadow-[0_0_14px_2px_rgb(255_216_74/0.8)]" />
            </div>
          </motion.div>

          {/* fields read counter, pinned to the bill */}
          <AnimatePresence>
            {shown >= 2500 && !done && (
              <motion.div key="count" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="absolute left-1/2 top-0 z-10 -translate-x-1/2 md:left-4 md:translate-x-0">
                <span className="inline-flex items-center gap-2 rounded-full bg-mark px-3 py-1 text-[0.78rem] font-semibold text-ink shadow-lg">
                  {read < FIELDS.length
                    ? <span className="size-1.5 animate-pulse rounded-full bg-ink" />
                    : <Check className="size-3.5" strokeWidth={3} />}
                  <span className="tnum">{read}/{FIELDS.length}</span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* checks */}
          <AnimatePresence>
            {step >= 2 && (
              <motion.div key="checks" initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}
                transition={{ type: "spring", duration: 0.5, bounce: 0 }}
                className="absolute bottom-3 left-3 right-3 rounded-2xl bg-card p-4 text-ink shadow-[0_24px_50px_-16px_rgb(0_0_0/0.6)] sm:left-auto sm:right-6 sm:w-[16.5rem] md:bottom-4 md:right-auto md:left-10">
                <div className="text-[0.78rem] font-medium text-ink-3">{t("c_title")}</div>
                <ul className="mt-2 space-y-2">
                  {(["c1", "c2", "c3"] as const).map((k, i) => {
                    const ok = shown >= CHECK_AT[i];
                    return (
                      <li key={k} className="flex items-center gap-2.5 text-[0.9rem] leading-snug">
                        <span className={`grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-200 ${ok ? "bg-safe text-white" : "bg-ground-2"}`}>
                          {ok ? <Check className="size-3" strokeWidth={3.5} /> : <span className="size-2.5 animate-spin rounded-full border-[1.5px] border-ink-3 border-t-transparent" />}
                        </span>
                        <span className={ok ? "" : "text-ink-3"}>{t(k)}</span>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          {/* the result */}
          <AnimatePresence>
            {done && (
              <motion.div key="result" initial={{ opacity: 0, y: 18, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                transition={{ type: "spring", duration: 0.6, bounce: 0.15 }}
                className="absolute left-3 right-3 top-6 rounded-2xl bg-card p-5 text-ink shadow-[0_30px_60px_-18px_rgb(0_0_0/0.7)] sm:left-8 sm:right-auto sm:w-[18rem] md:top-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-soft px-2.5 py-0.5 text-[0.8rem] font-medium text-safe">
                  <Check className="size-3.5" strokeWidth={3} />{t("r_label")}
                </span>
                <div className="amount mt-3 text-[2.9rem] text-ink" aria-live="polite">
                  <span className="marker">₹{inr(credit)}</span>
                </div>
                <div className="mt-2 text-[0.9rem] text-ink-2">{t("r_sub")}</div>
                <div className="mono mt-3 border-t border-line pt-2.5 text-[0.72rem] text-ink-3">SCD/1184 · 29AABCS7741K1Z2</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ---------- The phone ---------- */}
        <WhatsApp now={shown} />
      </div>

      {/* ---------- The rail ---------- */}
      <div className="relative flex items-stretch gap-2 border-t border-white/10 px-3 py-3 sm:px-5">
        <button type="button" onClick={() => setPlaying((p) => !p)} disabled={reduce}
          aria-label={playing ? t("pause") : t("play")}
          className="press grid size-10 shrink-0 place-items-center self-center rounded-full bg-white/10 text-band-ink hover:bg-white/20 disabled:opacity-40">
          {playing && !reduce ? <Pause className="size-4" fill="currentColor" /> : <Play className="size-4 translate-x-px" fill="currentColor" />}
        </button>
        <ol className="grid flex-1 grid-cols-4 gap-1.5">
          {STEPS.map((s, i) => {
            const end = STEPS[i + 1] ?? END;
            const fill = reduce ? (i <= step ? 1 : 0) : clamp((shown - s) / (end - s));
            const on = i === step;
            return (
              <li key={s}>
                <button type="button" onClick={() => jump(i)} aria-current={on ? "step" : undefined}
                  className={`group w-full rounded-xl px-2 pb-1.5 pt-2 text-left transition-colors duration-150 hover:bg-white/5 sm:px-3`}>
                  <span className="block h-[3px] overflow-hidden rounded-full bg-white/12">
                    <span className="block h-full origin-left rounded-full bg-mark" style={{ transform: `scaleX(${fill})` }} />
                  </span>
                  <span className={`mt-2 flex items-baseline gap-1.5 text-[0.9rem] font-medium transition-colors ${on ? "text-band-ink" : "text-band-ink/55 group-hover:text-band-ink/80"}`}>
                    <span className="kbd hidden text-band-ink/40 sm:inline">0{i + 1}</span>{t(`s${i + 1}`)}
                  </span>
                  <span className={`hidden text-[0.78rem] leading-snug transition-colors lg:block ${on ? "text-band-ink/70" : "text-band-ink/35"}`}>{t(`s${i + 1}d`)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function Mark({ on, children, className = "", block = false }: { on: boolean; children: React.ReactNode; className?: string; block?: boolean }) {
  const Tag = block ? "div" : "span";
  return (
    <Tag className={`${block ? "-mx-1 block rounded-[3px] px-1" : "-mx-0.5 rounded-[2px] px-0.5"} bg-no-repeat transition-[background-size] duration-500 ease-[var(--ease-out)] ${className}`}
      style={{ backgroundImage: "linear-gradient(rgb(255 216 74 / 0.75), rgb(255 216 74 / 0.75))", backgroundSize: on ? "100% 100%" : "0% 100%", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>
      {children}
    </Tag>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return <div className={`flex justify-between gap-3 ${bold ? "text-[0.74rem] font-bold" : ""}`}><span>{k}</span><span className="font-mono">{v}</span></div>;
}

function WhatsApp({ now }: { now: number }) {
  const t = useTranslations("phone");
  const td = useTranslations("demo");
  const visible = MSGS.filter((m) => now >= m.at && (m.until === undefined || now < m.until));
  const tapped = now >= 5650 && now < 6300;
  return (
    <div className="relative mx-auto w-full max-w-[17.5rem] md:-ml-6 md:mr-0">
      <div className="rounded-[2.3rem] bg-[#050605] p-2 shadow-[0_40px_80px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/10">
        <div className="relative flex h-[400px] flex-col overflow-hidden rounded-[1.85rem] bg-[var(--wa-wall)] sm:h-[520px]">
          <div className="absolute left-1/2 top-2.5 z-10 h-[18px] w-20 -translate-x-1/2 rounded-full bg-[#050605]" aria-hidden="true" />
          <div className="flex items-center gap-2.5 bg-wa-deep px-3.5 pb-2.5 pt-8 text-white">
            <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-white"><LogoMark size={32} /></span>
            <div className="leading-tight">
              <div className="text-[0.92rem] font-semibold">{t("name")}</div>
              <div className="text-[0.7rem] text-white/75">{t("status")}</div>
            </div>
          </div>
          <div className="flex flex-1 flex-col justify-end gap-1.5 overflow-hidden px-2.5 pb-2.5 text-ink" aria-hidden="true">
            <AnimatePresence initial={false}>
              {visible.map((m) => (
                <motion.div key={m.id} layout initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ type: "spring", duration: 0.42, bounce: 0 }}
                  className={`flex ${m.side === "out" ? "justify-end" : "justify-start"}`}>
                  <Bubble kind={m.kind} out={m.side === "out"} tapped={tapped} t={t} td={td} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-1.5 px-2 pb-3">
            <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[0.85rem] text-ink-3 shadow-sm">
              <span className="flex-1">{t("input")}</span><Paperclip className="size-4" />
            </div>
            <span className="grid size-9 place-items-center rounded-full bg-wa text-white"><Mic className="size-4" /></span>
          </div>
        </div>
      </div>
    </div>
  );
}

type T = ReturnType<typeof useTranslations>;
function Time({ out, at }: { out?: boolean; at: string }) {
  return <span className="ml-2 inline-flex translate-y-1 items-center gap-0.5 whitespace-nowrap text-[0.62rem] text-ink-3">{at}{out && <CheckCheck className="size-3.5 text-[#34b7f1]" />}</span>;
}

function Bubble({ kind, out, tapped, t, td }: { kind: Kind; out: boolean; tapped: boolean; t: T; td: T }) {
  const base = `max-w-[88%] rounded-xl px-2.5 py-1.5 text-[0.82rem] leading-snug shadow-[0_1px_1px_rgb(0_0_0/0.08)] ${out ? "rounded-tr-sm bg-[var(--wa-out)]" : "rounded-tl-sm bg-white"}`;
  if (kind === "typing")
    return <div className={`${base} flex gap-1 py-2.5`}>{[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-ink-3" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }} />)}</div>;
  if (kind === "photo")
    return (
      <div className={`${base} p-1`}>
        <div className="relative h-28 w-40 overflow-hidden rounded-lg bg-[#c9c2b2]">
          <div className="absolute inset-x-4 bottom-0 top-3 rotate-[-3deg] rounded-t-[3px] bg-[#fffef9] p-2 shadow">
            <div className="text-[0.42rem] font-bold">Shree Cement Distributors</div>
            <div className="mt-1.5 space-y-[3px]">{[86, 60, 74, 48, 66].map((w, i) => <div key={i} className="h-[3px] rounded bg-ink/15" style={{ width: `${w}%` }} />)}</div>
            <div className="mt-1.5 flex justify-between text-[0.42rem] font-bold"><span>Total</span><span>₹75,520</span></div>
          </div>
        </div>
        <div className="flex justify-end px-1"><Time out at="10:42" /></div>
      </div>
    );
  if (kind === "card")
    return (
      <div className={`${base} w-[88%] p-0`}>
        <div className="px-2.5 pb-2 pt-2">
          <div className="font-semibold">{t("card_title")}</div>
          <div className="mt-1 text-[0.76rem] text-ink-2">{t("card_kind")}</div>
          <div className="text-[0.76rem] font-medium">{t("card_from")}</div>
          <div className="text-[0.76rem] text-ink-2">{t("card_no")}</div>
          <div className="mt-1 text-[0.76rem] font-semibold tnum">{t("card_amount")}</div>
        </div>
        <div className="grid grid-cols-2 border-t border-black/5 text-center text-[0.8rem] font-semibold text-[#027eb5]">
          <span className={`relative py-1.5 transition-colors duration-200 ${tapped ? "bg-[#027eb5]/15" : ""}`}>{t("yes")}</span>
          <span className="border-l border-black/5 py-1.5">{t("fix")}</span>
        </div>
      </div>
    );
  if (kind === "yes") return <div className={base}>{t("yes")}<Time out at="10:42" /></div>;
  if (kind === "credit")
    return (
      <div className={base}>
        <div className="font-semibold">{t("credit")}</div>
        <div className="mt-0.5 flex gap-1.5"><span className="mt-0.5 grid size-3.5 shrink-0 place-items-center rounded-[3px] bg-safe text-white"><Check className="size-2.5" strokeWidth={4} /></span><span>{t("filed")}</span></div>
        <Time at="10:43" />
      </div>
    );
  return <div className={base}>{td("added")}<Time at="10:43" /></div>;
}
