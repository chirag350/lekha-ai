"use client";
import { DemoPin } from "@/components/DemoPin";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { rcmSet, fileGstr1Action, setFrequency } from "@/app/app/actions";
import { useRouter } from "next/navigation";
import { btn } from "./ui";

export function RcmButtons({ billId }: { billId: string }) {
  const t = useTranslations("app");
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex gap-1.5">
      <button className={`${btn.ghost} px-3 py-1 text-[0.85rem]`} disabled={pending} onClick={() => start(async () => { await rcmSet(billId, true); toast.success("✓"); })}>{t("rcm_yes")}</button>
      <button className={`${btn.ghost} px-3 py-1 text-[0.85rem]`} disabled={pending} onClick={() => start(async () => { await rcmSet(billId, false); toast.success("✓"); })}>{t("rcm_no")}</button>
    </span>
  );
}

/** File GSTR-1 only (by the 11th), with the owner's PIN. */
export function Gstr1Box({ period, demo = false }: { period: string; demo?: boolean }) {
  const t = useTranslations("app");
  const [pin, setPin] = useState("");
  const [pending, start] = useTransition();
  return (
    <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); start(async () => {
      const r = await fileGstr1Action(period, pin);
      if ("ok" in r) toast.success(`${t("gstr1_done")} · ${r.ref ?? ""}`); else toast.error(t(r.error === "pin" ? "wrong_pin" : "portal_down"));
      setPin("");
    }); }}>
      <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" type="password" autoComplete="one-time-code"
        aria-label={t("pin")} placeholder="PIN" className="tnum h-11 w-24 rounded-full bg-ground px-4 text-center tracking-[0.3em] ring-1 ring-line" />
      <button className={`${btn.ghost} flex-1`} disabled={pending || pin.length !== 4}><Send className="size-4" />{t("file_gstr1")}</button>
      {demo && <DemoPin pin="1234" onFill={setPin} className="basis-full justify-center" />}
    </form>
  );
}

/** Monthly or quarterly (QRMP) filing, as on the owner's GST registration. */
export function FrequencyToggle({ value }: { value: "MONTHLY" | "QRMP" }) {
  const t = useTranslations("app");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex gap-1 rounded-xl bg-ground-2 p-1 ring-1 ring-line" role="group" aria-label={t("filing")}>
      {(["MONTHLY", "QRMP"] as const).map((f) => (
        <button key={f} disabled={pending} aria-pressed={value === f} onClick={() => start(async () => { await setFrequency(f); router.push("/app/return"); })}
          className={`flex-1 rounded-lg px-3 min-h-9 text-[0.9rem] font-medium ${value === f ? "bg-band text-band-ink" : "text-ink-2"}`}>{t(`freq_${f}`)}</button>
      ))}
    </div>
  );
}
