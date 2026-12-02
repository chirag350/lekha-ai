import { desc, eq } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireAccountant } from "@/lib/guard";
import { env } from "@/lib/env";
import { formatINR } from "@/gst/money";
import { earningsOf } from "@/engine/flows/account";
import { Panel, PageTitle } from "@/components/app/ui";
import { Stamp } from "@/components/brand";
import { CopyLink } from "@/app/app/trucks/CopyLink";
import { PayoutButtons } from "./PayoutButtons";

export default async function Earnings() {
  const acc = await requireAccountant();
  const t = await getTranslations("ca");
  const lang = (await getLocale()) as Lang;
  const e = await earningsOf(acc.id);
  const ledger = await db.select({ c: T.commissions, name: T.businesses.name }).from(T.commissions).innerJoin(T.businesses, eq(T.businesses.id, T.commissions.businessId))
    .where(eq(T.commissions.accountantId, acc.id)).orderBy(desc(T.commissions.createdAt));
  const payouts = await db.query.payoutRequests.findMany({ where: eq(T.payoutRequests.accountantId, acc.id), orderBy: desc(T.payoutRequests.createdAt) });
  const R = (p: number) => formatINR(p, lang);
  const url = `${env.APP_URL}/r/${acc.referralCode}`;
  return (
    <>
      <PageTitle title={t("earnings")} />
      <dl className="grid grid-cols-2 overflow-hidden rounded-[var(--radius)] bg-sheet ring-1 ring-line md:grid-cols-4">
        {[[t("joined"), String(e.joined), ""], [t("earned"), R(e.earned), "text-leaf"], [t("pending"), R(e.pending), "text-royal"], [t("paid"), R(e.paid), ""]].map(([l, v, c], i) => (
          <div key={l} className={`px-5 py-5 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line md:border-t-0 md:border-l" : ""}`}><dt className="text-[0.88rem] text-ink-3">{l}</dt><dd className={`headline tnum mt-1 text-[1.9rem] ${c}`}>{v}</dd></div>
        ))}
      </dl>
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Panel title={t("ledger")} className="lg:col-span-3">
          <ul className="divide-y divide-line">
            {ledger.map(({ c, name }) => (
              <li key={c.id} className="grid grid-cols-[1fr_auto] items-center gap-3 px-5 py-3.5">
                <span><span className="block font-medium">{name.replace(/^Demo: /, "")}</span><span className="text-[0.88rem] text-ink-3">{t(`kind_${c.kind}`)}{c.period ? ` · ${c.period}` : ""}</span></span>
                <span className="flex items-center gap-3"><Stamp tone={c.status === "paid" ? "leaf" : c.status === "pending" ? "royal" : "turmeric"} tilt={-3} className="text-[0.64rem]">{t(`st_${c.status}`)}</Stamp><span className="tnum w-20 text-right font-medium">{R(c.amountPaise)}</span></span>
              </li>
            ))}
            {!ledger.length && <li className="px-5 py-8 text-center text-ink-2">{t("none")}</li>}
          </ul>
        </Panel>
        <div className="space-y-6 lg:col-span-2">
          <Panel title={t("invite")}>
            <div className="space-y-3 p-5">
              <p className="break-all rounded-lg bg-paper-2 px-3 py-2 font-medium">{url}</p>
              <CopyLink url={url} label={t("copy")} done="✓" />
            </div>
          </Panel>
          <Panel title={t("payout")}>
            <div className="space-y-3 p-5">
              <PayoutButtons canRequest={e.earned > 0} pending={payouts.filter((p) => p.status === "requested").map((p) => ({ id: p.id, amount: R(p.amountPaise) }))} />
              <p className="text-[0.85rem] text-ink-3">{t("payout_sim")}</p>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
