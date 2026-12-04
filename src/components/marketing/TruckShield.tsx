"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link2 } from "lucide-react";
import { SimBadge } from "@/components/brand";
import { Tile, Tray } from "./Tile";

/** An e-way bill with a live countdown. Validity follows Rule 138(10): 180 km → valid till midnight of the next day. */
export function TruckShield({ className = "" }: { className?: string }) {
  const t = useTranslations("truck");
  const [left, setLeft] = useState<string>("—");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const ist = new Date(now.getTime() + 5.5 * 3600_000);
      const end = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + 1, 23, 59, 59) - 5.5 * 3600_000;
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
          <span className="font-medium">{t("ewb")}</span><SimBadge />
        </div>
        <div className="px-4 py-4">
          {/* An Indian number plate, drawn as one. */}
          <div className="inline-flex items-stretch overflow-hidden rounded-md border-2 border-ink bg-white font-bold">
            <span className="flex items-end justify-center bg-[#1f4fa8] px-1.5 pb-1 text-[0.6rem] font-medium leading-none text-white">IND</span>
            <span className="mono px-3 py-1.5 text-[1.2rem] tracking-[0.1em]">KA 05 AB 4821</span>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-[0.92rem]">
            <div><dt className="text-[0.78rem] text-ink-3">{t("value")}</dt><dd className="amount text-[1.05rem]">₹1,13,280</dd></div>
            <div><dt className="text-[0.78rem] text-ink-3">{t("distance")}</dt><dd className="font-medium">180 km</dd></div>
          </dl>
        </div>
        <div className="border-t border-line bg-mark-soft px-4 py-3.5">
          <div className="text-[0.78rem] text-ink-2">{t("valid")}</div>
          <div className="amount mt-1 text-[1.75rem]" suppressHydrationWarning>{left} <span className="text-[0.95rem] font-medium text-ink-2">{t("left")}</span></div>
        </div>
      </Tray>
      <p className="mt-3 inline-flex items-center gap-2 text-[0.85rem] text-ink-3"><Link2 className="size-4" strokeWidth={1.75} />{t("link")}: <span className="mono text-blue">lekha.ai/t/…</span></p>
    </Tile>
  );
}
