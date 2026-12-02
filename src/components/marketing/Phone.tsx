"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Check, CheckCheck, FileText, Mic, Paperclip, Play } from "lucide-react";
import { LogoMark, Stamp } from "@/components/brand";

type Msg =
  | { id: string; at: number; side: "in" | "out"; kind: "photo" | "text" | "card" | "voice" | "doc" | "typing"; textKey?: string; pressed?: number };

// One conversation, timed in milliseconds. Real product behaviour, demo content.
const SCRIPT: Msg[] = [
  { id: "photo", at: 600, side: "out", kind: "photo" },
  { id: "t1", at: 1400, side: "in", kind: "typing" },
  { id: "reading", at: 2100, side: "in", kind: "text", textKey: "reading" },
  { id: "card", at: 3400, side: "in", kind: "card" },
  { id: "yes", at: 5200, side: "out", kind: "text", textKey: "yes" },
  { id: "credit", at: 6200, side: "in", kind: "text", textKey: "credit" },
  { id: "voice", at: 8800, side: "out", kind: "voice" },
  { id: "t2", at: 9600, side: "in", kind: "typing" },
  { id: "heard", at: 10400, side: "in", kind: "text", textKey: "voice_said" },
  { id: "reply", at: 11300, side: "in", kind: "doc", textKey: "voice_reply" },
];
const STAMP_AT = 6900;
const LOOP = 16500;

export function Phone() {
  const t = useTranslations("phone");
  // Server and first client render agree (false); then the real preference applies.
  const reduce = useSyncExternalStore(
    (cb) => { const m = matchMedia("(prefers-reduced-motion: reduce)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const [tick, setNow] = useState(0);
  // Under reduced motion, show the finished conversation without animating it.
  const now = reduce ? 13_000 : tick;

  useEffect(() => {
    if (reduce) return;
    let start = performance.now();
    let raf = 0;
    const tick = (ts: number) => {
      let el = ts - start;
      if (el > LOOP) { start = ts; el = 0; }
      setNow(el);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  const visible = SCRIPT.filter((m, i) => {
    if (now < m.at) return false;
    if (m.kind === "typing") { const next = SCRIPT[i + 1]; return !next || now < next.at; }
    return true;
  });
  const pressed = now > 5000;
  const stamped = now > STAMP_AT;
  const fading = now > LOOP - 700;

  return (
    <div className="relative mx-auto w-[min(100%,350px)]">
      {/* The stamp lands on the ledger, outside the phone: the work is done in the real world. */}
      <AnimatePresence>
        {stamped && !fading && (
          <motion.div key="stamp" className="pointer-events-none absolute -bottom-6 right-2 z-20 sm:-left-48 sm:bottom-auto sm:right-auto sm:top-[58%]"
            initial={{ scale: 1.6, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: -11 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}>
            <Stamp tone="leaf" tilt={0} className="bg-sheet/70 px-4 py-2 text-lg sm:text-xl">
              <Check className="size-5" strokeWidth={3.2} />{t("stamp")} · ₹11,520
            </Stamp>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative rounded-[2.6rem] bg-ink p-2.5 shadow-[var(--shadow-lg)] ring-1 ring-black/40">
        <div className="absolute left-1/2 top-3.5 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-ink" aria-hidden="true" />
        <div className="relative flex h-[600px] flex-col overflow-hidden rounded-[2.05rem] bg-[var(--wa-wall)] sm:h-[640px]">
          {/* Chat header */}
          <div className="flex items-center gap-2.5 bg-wa-deep px-4 pb-3 pt-9 text-white">
            <span className="grid size-9 place-items-center rounded-full bg-[#fff8ee]"><LogoMark size={26} /></span>
            <div className="leading-tight">
              <div className="font-semibold">{t("name")}</div>
              <div className="text-xs text-white/75">{t("status")}</div>
            </div>
          </div>

          {/* Messages */}
          <motion.div className="flex flex-1 flex-col justify-end gap-2 overflow-hidden px-3 pb-3" animate={{ opacity: fading ? 0 : 1 }} transition={{ duration: 0.5 }}
            aria-live="off" role="img" aria-label={`${t("reading")} ${t("card_title")} ${t("credit")} ${t("filed")}`}>
            <AnimatePresence initial={false}>
              {visible.map((m) => (
                <motion.div key={m.id} layout initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ type: "spring", duration: 0.4, bounce: 0 }}
                  className={`flex ${m.side === "out" ? "justify-end" : "justify-start"}`}>
                  <Bubble m={m} pressed={pressed} t={t} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Composer */}
          <div className="flex items-center gap-2 bg-[var(--wa-wall)] px-2.5 pb-4">
            <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[0.95rem] text-ink-3 shadow-sm">
              <span className="flex-1">{t("input")}</span><Paperclip className="size-4" />
            </div>
            <span className="grid size-11 place-items-center rounded-full bg-wa text-white"><Mic className="size-5" /></span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Time({ out }: { out?: boolean }) {
  return <span className="ml-2 inline-flex translate-y-1 items-center gap-0.5 text-[0.68rem] text-ink-3">10:4{out ? 2 : 3}{out && <CheckCheck className="size-3.5 text-[#34b7f1]" />}</span>;
}

function Bubble({ m, pressed, t }: { m: Msg; pressed: boolean; t: ReturnType<typeof useTranslations> }) {
  const base = `max-w-[84%] rounded-2xl px-3 py-2 text-[0.92rem] leading-snug shadow-[0_1px_1px_rgb(0_0_0/0.08)] ${m.side === "out" ? "rounded-br-md bg-[var(--wa-out)]" : "rounded-bl-md bg-white"}`;
  if (m.kind === "typing")
    return <div className={`${base} flex gap-1 py-3`}>{[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-ink-3" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }} />)}</div>;
  if (m.kind === "photo")
    return (
      <div className={`${base} p-1`}>
        <div className="relative h-36 w-48 overflow-hidden rounded-xl bg-[#d8d2c4]">
          <div className="absolute inset-x-3 top-3 bottom-0 rotate-[-3deg] rounded-t-md bg-white p-2.5 shadow">
            <div className="text-[0.55rem] font-bold tracking-wide text-ink">TAX INVOICE</div>
            <div className="mt-0.5 text-[0.5rem] text-ink-2">Shree Cement Distributors</div>
            <div className="mt-2 space-y-1">{[80, 64, 72, 50].map((w, i) => <div key={i} className="h-1 rounded bg-ink/15" style={{ width: `${w}%` }} />)}</div>
            <div className="mt-2 flex justify-between text-[0.5rem] font-semibold"><span>Total</span><span className="tnum">₹75,520</span></div>
          </div>
        </div>
        <div className="flex justify-end px-1 pt-0.5"><Time out /></div>
      </div>
    );
  if (m.kind === "card")
    return (
      <div className={`${base} w-[84%] p-0`}>
        <div className="px-3 pb-2 pt-2.5">
          <div className="font-semibold">{t("card_title")}</div>
          <div className="mt-1 text-[0.85rem] text-ink-2">🛒 {t("card_kind")}</div>
          <div className="text-[0.85rem]">{t("card_from")}</div>
          <div className="text-[0.85rem] text-ink-2">{t("card_no")}</div>
          <div className="mt-1 text-[0.85rem] font-semibold tnum">{t("card_amount")}</div>
        </div>
        <div className="grid grid-cols-2 border-t border-black/5 text-center text-[0.88rem] font-semibold text-[#027eb5]">
          <motion.span className="py-2" animate={pressed ? { backgroundColor: ["rgba(2,126,181,0)", "rgba(2,126,181,0.14)", "rgba(2,126,181,0)"] } : {}} transition={{ duration: 0.6 }}>{t("yes")}</motion.span>
          <span className="border-l border-black/5 py-2">{t("fix")}</span>
        </div>
      </div>
    );
  if (m.kind === "voice")
    return (
      <div className={`${base} flex w-56 items-center gap-2`}>
        <Play className="size-5 fill-ink-2 text-ink-2" />
        <div className="flex h-6 flex-1 items-center gap-[2px]">
          {[4, 9, 14, 7, 16, 11, 5, 13, 18, 9, 6, 12, 15, 8, 4, 10, 14, 6, 9, 5].map((h, i) => <span key={i} className="w-[3px] rounded-full bg-ink-3/70" style={{ height: h }} />)}
        </div>
        <span className="text-[0.7rem] text-ink-3">{t("voice_note")}</span>
      </div>
    );
  if (m.kind === "doc")
    return (
      <div className={`${base}`}>
        <div>{t("voice_reply")}</div>
        <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-paper-2 px-2 py-1.5 text-[0.8rem]"><FileText className="size-5 text-cloth" /><span className="font-medium">LK-26-27-0012.pdf</span></div>
      </div>
    );
  const text = t(m.textKey!);
  if (m.id === "credit")
    return <div className={base}><div className="font-semibold">{text}</div><div className="mt-0.5">✅ {t("filed")}</div><Time /></div>;
  if (m.id === "heard") return <div className={base}><span className="text-ink-2">🎤 </span><span>{text}</span><Time /></div>;
  return <div className={base}>{text}<Time out={m.side === "out"} /></div>;
}
