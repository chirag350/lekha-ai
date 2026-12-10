"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { approveReturn, caApprove } from "@/app/app/actions";
import { DemoPin } from "@/components/DemoPin";

export function ApproveBox({ period, returnId, mode, demo = false }: { period: string; returnId: string; mode: "owner" | "accountant"; demo?: boolean }) {
  const t = useTranslations();
  const [pin, setPin] = useState("");
  const [pending, start] = useTransition();
  if (mode === "accountant")
    return <button disabled={pending} onClick={() => start(async () => { await caApprove(returnId); toast.success(t("ca.approved_note")); })} className="press inline-flex w-full items-center justify-center gap-2 rounded-full bg-band px-5 py-3.5 font-medium text-band-ink"><Lock className="size-4" />{t("ca.approve")}</button>;
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); start(async () => {
      const r = await approveReturn(period, pin);
      if ("ok" in r) { if ("queued" in r) toast.info(t("app.queued")); else toast.success(`${t("app.filed")} · ${r.ref}`); }
      else { toast.error(t("app.wrong_pin")); setPin(""); }
    }); }}>
      <label className="block text-[0.95rem] font-medium" htmlFor="pin">{t("app.pin")}</label>
      <input id="pin" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" autoComplete="one-time-code" type="password" placeholder="••••"
        className="tnum h-16 w-full rounded-2xl bg-ground px-4 text-center text-[1.8rem] tracking-[0.7em] placeholder:tracking-[0.4em] placeholder:text-ink-3/50 ring-1 ring-line outline-none focus:ring-2 focus:ring-ink" />
      {demo ? <DemoPin pin="1234" onFill={setPin} /> : <p className="text-[0.85rem] text-ink-3">{t("app.pin_hint")}</p>}
      <button disabled={pending || pin.length !== 4} className="press inline-flex w-full items-center justify-center gap-2 rounded-full bg-band px-5 py-3.5 font-medium text-band-ink disabled:opacity-50"><Lock className="size-4" />{t("app.approve")}</button>
    </form>
  );
}
