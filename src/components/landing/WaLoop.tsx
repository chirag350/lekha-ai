"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Pause, Play } from "lucide-react";
import { LogoMark } from "@/components/brand";

/**
 * The hero's small card: one bill on WhatsApp. It shows finished first, holds, then its three steps
 * arrive 0.7 s apart (bill sent, reading, credit safe) and hold again. Restarts when the pointer enters; pause disc bottom-right.
 */
export function WaLoop() {
  const t = useTranslations();
  const [step, setStep] = useState(3);
  const [paused, setPaused] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const run = () => {
    clear();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setStep(3);
    setStep(0);
    [1, 2, 3].forEach((s, i) => timers.current.push(setTimeout(() => setStep(s), 500 + i * 700)));
    timers.current.push(setTimeout(run, 500 + 3 * 700 + 1800));
  };
  useEffect(() => {
    if (paused) { clear(); return; }
    timers.current.push(setTimeout(run, 1800));
    return clear;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);
  const shown = paused ? 3 : step;
  const show = (n: number) => `transition-[opacity,transform] duration-300 ${shown >= n ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"}`;
  return (
    <div className="relative overflow-hidden rounded-lg bg-[#efeae2] shadow-[var(--shadow-lg)] ring-1 ring-black/5" onMouseEnter={() => !paused && run()}>
      <div className="flex items-center gap-2.5 bg-wa-deep px-3.5 py-2.5 text-white">
        <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-white"><LogoMark size={32} /></span>
        <div className="leading-tight"><div className="text-[14px] font-semibold">{t("phone.name")}</div><div className="text-[12px] text-white/75">{t("phone.status")}</div></div>
      </div>
      <div className="space-y-2 px-3 pb-12 pt-3 text-[13px] leading-snug">
        <div className={`ml-auto w-fit rounded-lg rounded-tr-sm bg-[var(--wa-out)] px-2.5 py-1.5 ${show(1)}`}>📄 SCD-1184.jpg</div>
        <div className={`w-fit max-w-[90%] rounded-lg rounded-tl-sm bg-white px-2.5 py-1.5 ${show(2)}`}>{t("phone.reading")}</div>
        <div className={`w-fit max-w-[92%] rounded-lg rounded-tl-sm bg-white px-2.5 py-2 ${show(3)}`}>
          <div className="font-semibold">{t("phone.credit")}</div>
          <div className="mt-0.5 text-[#0a7342]">✓ {t("phone.filed")}</div>
        </div>
      </div>
      <button onClick={() => setPaused((p) => !p)} aria-label={paused ? t("lp.wa_play") : t("lp.wa_pause")}
        className="absolute bottom-2.5 right-2.5 grid size-8 place-items-center rounded-full bg-white/90 text-ink shadow-sm ring-1 ring-black/10 transition-colors hover:bg-white">
        {paused ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
      </button>
    </div>
  );
}
