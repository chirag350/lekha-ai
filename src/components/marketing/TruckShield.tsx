"use client";
import { SIM_BADGE } from "@/portal/badge";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link2, Truck } from "lucide-react";
import { Stamp } from "@/components/brand";

/** A permit slip with a live countdown. Validity follows Rule 138(10): 180 km → valid till midnight of the next day. */
export function TruckShield() {
  const t = useTranslations("truck");
  const [left, setLeft] = useState<string>("—");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const ist = new Date(now.getTime() + 5.5 * 3600_000);
      const end = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + 1, 23, 59, 59) - 5.5 * 3600_000;
      const s = Math.max(0, Math.floor((end - now.getTime()) / 1000));
      const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
      setLeft(`${h}h ${String(m).padStart(2, "0")}m ${String(sec).padStart(2, "0")}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
      <div className="order-2 lg:order-1 lg:col-span-7">
        <div className="relative mx-auto max-w-xl">
          <div className="rounded-2xl bg-sheet shadow-[0_8px_24px_rgb(27_32_69/0.08)] ring-1 ring-line">
            <div className="flex items-center justify-between rounded-t-2xl bg-ink px-5 py-3 text-paper">
              <span className="inline-flex items-center gap-2 font-medium"><Truck className="size-[18px] text-paper/70" strokeWidth={1.5} />Truck Shield · {t("ewb")}</span>
              <Stamp tone="violet" tilt={0} className="bg-paper text-[0.62rem] !mix-blend-normal !opacity-100">{SIM_BADGE}</Stamp>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-5 text-[0.98rem] sm:grid-cols-3">
              <div><dt className="text-[0.8rem] text-ink-3">{t("bill")}</dt><dd className="font-medium">MH/26-27/0413</dd></div>
              <div><dt className="text-[0.8rem] text-ink-3">{t("value")}</dt><dd className="tnum font-medium">₹1,13,280</dd></div>
              <div><dt className="text-[0.8rem] text-ink-3">{t("distance")}</dt><dd className="font-medium">180 km</dd></div>
              <div className="col-span-2 sm:col-span-3">
                <dt className="mb-1.5 text-[0.8rem] text-ink-3">{t("vehicle")}</dt>
                {/* An Indian number plate, drawn as one. */}
                <dd className="inline-flex items-stretch overflow-hidden rounded-md border-2 border-ink bg-white font-bold">
                  <span className="flex items-end justify-center bg-[#1f4fa8] px-1.5 pb-1 text-[0.6rem] font-medium leading-none text-white">IND</span>
                  <span className="px-3 py-1.5 text-[1.35rem] tracking-[0.12em] condensed">KA 05 AB 4821</span>
                </dd>
              </div>
            </dl>
            <div className="perforated flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-ink/25 px-5 py-4">
              <div>
                <div className="text-[0.8rem] text-ink-3">{t("valid")}</div>
                <div className="headline tnum text-[1.6rem] text-cloth" suppressHydrationWarning>{left} <span className="text-[1rem] font-medium text-ink-3">{t("left")}</span></div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-lg bg-paper-2 px-3 py-2 text-[0.95rem] text-ink-2 ring-1 ring-line"><Link2 className="size-4" strokeWidth={1.5} />{t("link")}: <span className="text-royal">lekha.ai/t/…</span></span>
            </div>
          </div>
        </div>
      </div>
      <div className="order-1 lg:order-2 lg:col-span-5">
        <h3 className="display text-[clamp(2.2rem,4.4vw,3.5rem)]">{t("title")}</h3>
        <p className="mt-5 max-w-md text-[1.15rem] leading-relaxed text-ink-2">{t("sub")}</p>
      </div>
    </div>
  );
}
