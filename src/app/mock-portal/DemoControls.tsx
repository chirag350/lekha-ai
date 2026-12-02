"use client";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { RotateCw, Zap, ZapOff } from "lucide-react";
import { armPortalFailure, runSchedulerNow } from "./actions";

export function DemoControls({ armed }: { armed: number }) {
  const t = useTranslations("mock");
  const [pending, start] = useTransition();
  const btn = "press inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 font-medium disabled:opacity-50";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`mr-2 rounded-full px-3 py-1 text-[0.85rem] font-semibold ${armed ? "bg-risk/10 text-risk" : "bg-safe/10 text-safe"}`} role="status">
        {armed ? t("armed", { count: armed }) : t("none_armed")}
      </span>
      <button className={`${btn} bg-risk text-white`} disabled={pending} onClick={() => start(async () => { await armPortalFailure(armed + 1); toast.info(t("armed_toast")); })}>
        <Zap className="size-4" />{t("fail_next")}
      </button>
      {armed > 0 && <button className={`${btn} bg-card ring-1 ring-line`} disabled={pending} onClick={() => start(async () => { await armPortalFailure(0); })}><ZapOff className="size-4" />{t("clear")}</button>}
      <button className={`${btn} bg-band text-band-ink`} disabled={pending} onClick={() => start(async () => { await runSchedulerNow(); toast.success(t("ran")); })}>
        <RotateCw className={`size-4 ${pending ? "animate-spin" : ""}`} />{t("run_now")}
      </button>
    </div>
  );
}
