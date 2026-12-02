"use client";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { caPayout, caSimulatePaid } from "@/app/app/actions";
import { btn } from "@/components/app/ui";

export function PayoutButtons({ canRequest, pending }: { canRequest: boolean; pending: { id: string; amount: string }[] }) {
  const t = useTranslations("ca");
  const [busy, start] = useTransition();
  return (
    <div className="space-y-2">
      <button className={`${btn.leaf} w-full`} disabled={!canRequest || busy} onClick={() => start(() => caPayout())}>{t("payout")}</button>
      {pending.map((p) => (
        <button key={p.id} className={`${btn.ghost} w-full`} disabled={busy} onClick={() => start(() => caSimulatePaid(p.id))}>{t("pay_now")} · {p.amount}</button>
      ))}
    </div>
  );
}
