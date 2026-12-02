"use client";
import { useTranslations } from "next-intl";
import CountUp from "@/components/bits/CountUp/CountUp";
import { Chip } from "@/components/brand";

const WAVE = [5, 9, 14, 8, 16, 11, 6, 13, 17, 9, 12, 7];

/**
 * The counter standee: the white card with the deep band that every shop counter has next to its speaker box.
 * Here it announces one bill's result — reading, checking, then the rupees that are safe.
 * stage: 0–1 reading, 2 checking the supplier, 3 credit safe.
 */
export function Standee({ stage }: { stage: number }) {
  const t = useTranslations();
  const done = stage >= 3;
  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-[var(--shadow-lg)] ring-1 ring-black/5">
      <div className="band flex items-center justify-between gap-2 px-4 py-2.5">
        <span className="truncate text-[0.85rem] font-medium">{t("standee.title")}</span>
        <span className="rounded bg-white/12 px-1.5 py-0.5 text-[0.68rem] text-band-ink/80">{t("standee.demo")}</span>
      </div>
      <div className="px-4 pb-4 pt-3.5">
        <div className="h-6">
          {done
            ? <Chip tone="safe">{t("standee.safe")}</Chip>
            : <Chip tone="amber">{stage >= 2 ? t("standee.checked") : t("standee.reading")}</Chip>}
        </div>
        <div className={`amount mt-2.5 text-[2.6rem] transition-colors duration-300 ${done ? "text-safe" : "text-ink/25"}`} aria-live="polite">
          {done ? <>₹<CountUp key="go" from={0} to={11520} duration={0.9} separator="," easing="expo" trigger="load" /></> : <span className="inline-block h-[0.8em] w-36 animate-pulse rounded-md bg-ground-2 align-middle" aria-hidden="true" />}
        </div>
        <div className="mono mt-2 truncate text-[0.75rem] text-ink-3">SCD/1184 · 29AABCS7741K1Z2</div>
        <div className="mt-3 flex items-center gap-2.5 border-t border-line pt-3">
          <span className={`speak flex h-5 items-center gap-[3px] ${done ? "" : "idle"}`} aria-hidden="true">
            {WAVE.map((h, i) => <span key={i} className="w-[3px] rounded-full bg-band" style={{ height: h, "--i": i } as React.CSSProperties} />)}
          </span>
          <span className="text-[0.78rem] leading-tight text-ink-3">{t("standee.speaks")}</span>
        </div>
      </div>
    </div>
  );
}
