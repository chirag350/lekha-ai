"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Link2 } from "lucide-react";
import { SimBadge } from "@/components/brand";
import { Tile, Tray } from "./Tile";

/** Live consignment in Vijaya Precision Works (VPW/26-27/209): 860 km Bengaluru–Pune, inside the 8-hour extension window. */
export function TruckShield({ className = "", host }: { className?: string; host: string }) {
  const t = useTranslations("truck");
  const [left, setLeft] = useState<string>("—");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const ist = new Date(now.getTime() + 5.5 * 3600_000);
      const end = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), 23, 59, 59) - 5.5 * 3600_000;
      const s = Math.max(0, Math.floor((end - now.getTime()) / 1000));
      const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
      setLeft(`${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <Tile title={t("title")} sub={t("sub")} className={className}>
      <Tray className="bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ground px-4 py-2.5 text-[0.85rem]">
          <span className="font-medium">{t("ewb")}</span>
          <span><span className="sr-only"> · </span><SimBadge /></span>
        </div>
        <div className="px-4 py-4">
          {/* An Indian number plate, drawn as one with explicit spacing between state code and number. */}
          <div className="inline-flex items-stretch overflow-hidden rounded-md border-2 border-ink bg-white font-bold">
            <span className="flex items-end justify-center bg-[#1f4fa8] px-1.5 pb-1 text-[0.6rem] font-medium leading-none text-white">IND</span>
            <span className="sr-only"> </span>
            <span className="mono px-3 py-1.5 text-[1.2rem] tracking-[0.1em]">KA 51 AC 7788</span>
          </div>
          <p className="mt-2.5 text-[0.82rem] text-ink-3">Sunrise Auto Components, Pune · <span className="mono">VPW/26-27/209</span></p>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-[0.92rem]">
            <div><dt className="text-[0.78rem] text-ink-3">{t("value")}</dt><dd className="amount text-[1.05rem]">₹5,90,000</dd></div>
            <div><dt className="text-[0.78rem] text-ink-3">{t("distance")}</dt><dd className="font-medium">860 km</dd></div>
          </dl>
        </div>
        <div className="border-t border-line bg-amber-soft px-4 py-3.5">
          <div className="text-[0.8rem] font-medium text-ink-2">{t("valid")}</div>
          <div className="amount mt-1 text-[1.75rem]" suppressHydrationWarning>{left} <span className="text-[0.95rem] font-medium text-ink-2">{t("left")}</span></div>
        </div>
      </Tray>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mono rounded-md bg-ground-2 px-2 py-0.5 text-[0.74rem] text-ink-3">{t("cite")}</span>
      </div>
      {/* The real driver page, in demo mode: real vehicle-number checks, nothing saved. */}
      <a href="/t/demo" target="_blank" rel="noopener" className="press group mt-3 flex min-h-12 items-center gap-3 rounded-2xl bg-blue-soft px-3.5 py-2 text-blue hover:bg-[#d8e1fb]">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue text-white"><Link2 className="size-4" strokeWidth={2} /></span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[0.92rem] font-semibold">{t("open")}</span>
          <span className="mono block truncate text-[0.75rem] opacity-80">{host}/t/demo</span>
        </span>
        <ArrowUpRight className="size-4 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </Tile>
  );
}
