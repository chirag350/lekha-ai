import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { requireOwner } from "@/lib/guard";
import { portal } from "@/portal";
import { billsFor } from "@/lib/queries";
import { creditTotals } from "@/engine/flows/credit";
import { defaultPeriodFor } from "@/engine/flows/returns";
import { monthName, tr } from "@/engine/i18n";
import { formatINR } from "@/gst/money";
import { plain } from "@/lib/plain";
import type { Lang } from "@/db/schema";
import { Panel, PageTitle, FilingChip, Stat } from "@/components/app/ui";
import { Chip } from "@/components/brand";
import { Upload2b } from "./Upload2b";
import { ImsInboxCard, type ImsItem } from "./ImsInboxCard";
import { vendorScores } from "@/lib/vendors";
import { VendorBadge } from "@/components/app/VendorBadge";
import { dmy } from "@/components/app/BillList";

export default async function Credit() {
  const { business } = await requireOwner();
  const t = await getTranslations("app");
  const lang = (await getLocale()) as Lang;
  const period = defaultPeriodFor(business);
  const [tot, rows, vendors] = await Promise.all([creditTotals(business.id, period), billsFor(business.id), vendorScores(business.id)]);
  // Seeded statements can be older than the current working return.
  const demoPeriod = business.isDemo
    ? rows.filter(({ b }) => b.source === "demo" && b.kind === "purchase" && b.status === "confirmed" && b.period)
      .map(({ b }) => b.period!).sort().at(-1)
    : undefined;
  const statementPeriod = demoPeriod ?? period;
  const purchases = rows.filter((r) => r.b.kind === "purchase" && r.b.status === "confirmed" && r.check);
  const order = { not_filed: 0, not_checked: 1, filed: 2 } as const;
  purchases.sort((a, b) => order[a.check!.status] - order[b.check!.status] || b.check!.creditPaise - a.check!.creditPaise);
  const R = (p: number) => formatINR(p, lang);
  const totalCredit = Math.max(1, tot.safe + tot.risk + tot.unchecked);
  const safePct = Math.round((tot.safe / totalCredit) * 100);
  const riskPct = Math.round((tot.risk / totalCredit) * 100);
  const atRiskPurchases = purchases.filter((r) => r.check!.status === "not_filed");
  const otherPurchases = purchases.filter((r) => r.check!.status !== "not_filed");
  const pendingConfirmPurchases = rows.filter(
    (r) => r.b.kind === "purchase" && (r.b.status === "needs_info" || r.b.status === "needs_confirm") && r.b.docType !== "DELIVERY_CHALLAN",
  );
  const pendingConfirmPaise = pendingConfirmPurchases.reduce(
    (s, { b }) => s + b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise,
    0,
  );
  const imsItems: ImsItem[] = purchases
    .filter((r) => r.b.docType !== "DELIVERY_CHALLAN" && !r.b.blockedCreditPaise)
    .map(({ b, check, dec }) => ({
      id: b.id,
      partyName: b.partyName ?? "—",
      invoiceNo: b.invoiceNo ?? "—",
      invoiceDate: dmy(b.invoiceDate),
      taxLabel: R(check!.creditPaise),
      docType: b.docType,
      filingStatus: check!.status,
      imsStatus: (b.imsStatus ?? "PENDING_ACTION") as ImsItem["imsStatus"],
      decision: (dec?.decision ?? null) as ImsItem["decision"],
    }));
  // Why Lekha suggests rejecting: the bill's own problem, in the owner's language.
  const why = (b: (typeof purchases)[number]["b"], code: string) => {
    const i = b.issues.find((x) => x.code === code);
    return i ? plain(tr(lang, `issue_${i.code}` as Parameters<typeof tr>[1], Object.fromEntries(Object.entries(i.params ?? {}).map(([k, v]) => [k, typeof v === "number" && k !== "rate" ? R(v) : k === "deadline" ? dmy(String(v)) : String(v)])))) : null;
  };
  const renderRow = ({ b, check, dec }: (typeof purchases)[number]) => (
    <li key={b.id}>
      <Link href={`/app/bills/${b.id}`} className="grid min-h-16 grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-1.5 px-4 py-3.5 transition-colors duration-150 hover:bg-ground sm:px-5">
        <span className="min-w-0">
          <span className="block truncate font-medium">{b.partyName}</span>
          <span className="block text-[0.88rem] text-ink-3"><span className="mono">{b.invoiceNo}</span> · {dmy(b.invoiceDate)}</span>
          {b.blockedCreditPaise > 0 && !b.blockedOverrideReason && (
            <span className="mt-1 inline-block text-[0.82rem] font-medium text-risk">
              Blocked under CGST s.17(5) — excluded from Safe ITC
            </span>
          )}
          {dec && <span className="block text-[0.85rem] text-ink-2">{t("rec")}: <b className="font-medium text-ink">{t(`rec_${dec.decision ?? dec.recommendation}`)}</b>{!dec.decision && dec.recommendation === "reject" && why(b, dec.reasonCode) ? <span className="text-ink-3"> — {why(b, dec.reasonCode)}</span> : null}</span>}
        </span>
        <span className="flex flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <span className={`amount text-right text-[1.05rem] sm:order-2 sm:w-24 ${check!.status === "not_filed" ? "text-risk" : ""}`}>{R(check!.creditPaise)}</span>
          <span className="sm:order-1"><FilingChip status={check!.status} label={t(`status_${check!.status}`)} /></span>
        </span>
        <ChevronRight className="size-4 text-ink-3" />
      </Link>
    </li>
  );
  return (
    <>
      <PageTitle title={t("credit_title", { month: monthName(period, lang) })} sub={t("credit_help")} badge={t("credit")} icon={<ShieldCheck className="size-3.5 text-safe" />} />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <Panel title={t("g2b_title")} className="lg:sticky lg:top-6 lg:col-start-3 lg:row-start-2">
          <Upload2b period={statementPeriod} month={monthName(statementPeriod, lang)} isDemo={business.isDemo && portal.simulated} canFetch={business.isDemo || !portal.simulated} />
        </Panel>
        <div className="rounded-[20px] bg-card p-5 ring-1 ring-line lg:col-span-3 lg:row-start-1">
          <dl className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
            <Stat label={t("safe")} value={R(tot.safe)} note={t("safe_d")} tone="safe" />
            <Stat label={t("risk")} value={R(tot.risk)} note={t("risk_d")} tone="risk" />
            <Stat label={t("unchecked")} value={R(tot.unchecked)} note={t("unchecked_d")} tone="muted" />
          </dl>
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-ground-2" aria-hidden="true">
            {safePct > 0 && <div className="bg-safe" style={{ width: `${safePct}%` }} />}
            {riskPct > 0 && <div className="bg-risk" style={{ width: `${riskPct}%` }} />}
          </div>
        </div>
        <div className="space-y-6 lg:col-span-2 lg:col-start-1 lg:row-start-2">
        <ImsInboxCard items={imsItems} />
        {atRiskPurchases.length > 0 && (
          <section className="min-w-0 overflow-hidden rounded-[20px] bg-[#FFF8F6] ring-1 ring-risk/35">
            <div className="flex min-h-13 items-center justify-between gap-3 border-b border-risk/20 px-5 py-3">
              <h2 className="text-[1.02rem] font-semibold text-risk">{t("risk")} · {atRiskPurchases.length}</h2>
              <Chip tone="risk">{R(tot.risk)}</Chip>
            </div>
            <ul className="divide-y divide-risk/15">{atRiskPurchases.map(renderRow)}</ul>
          </section>
        )}
        {pendingConfirmPurchases.length > 0 && (
          <section className="min-w-0 overflow-hidden rounded-[20px] bg-amber-soft/50 ring-1 ring-amber/35">
            <div className="flex min-h-13 items-center justify-between gap-3 border-b border-amber/20 px-5 py-3">
              <h2 className="text-[1.02rem] font-semibold">Bills to check before claiming credit</h2>
              <Chip tone="amber">{R(pendingConfirmPaise)}</Chip>
            </div>
            <ul className="divide-y divide-amber/15">
              {pendingConfirmPurchases.map(({ b }) => {
                const gst = b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise;
                const faded = b.missing.includes("invoiceNo");
                return (
                  <li key={b.id}>
                    <Link href={`/app/bills/${b.id}`} className="grid min-h-16 grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-1.5 px-4 py-3.5 transition-colors duration-150 hover:bg-ground sm:px-5">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{b.partyName ?? "—"}</span>
                        <span className="block text-[0.88rem] text-ink-3"><span className="mono">{b.invoiceNo ?? "—"}</span> · {dmy(b.invoiceDate)}</span>
                        <span className="block text-[0.84rem] font-medium text-amber">
                          {faded ? "Check the faded bill number" : "Waiting for your review"}
                        </span>
                      </span>
                      <span className="flex flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                        <span className="amount text-right text-[1.05rem] text-amber sm:order-2 sm:w-24">{R(gst)}</span>
                        <span className="sm:order-1"><Chip tone="amber">{faded ? "Faded bill no." : t(`st_${b.status}`)}</Chip></span>
                      </span>
                      <ChevronRight className="size-4 text-ink-3" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <Panel>
          <ul className="divide-y divide-line">
            {otherPurchases.map(renderRow)}
            {!purchases.length && <li className="px-5 py-10 text-center text-ink-2">{t("empty_bills")}</li>}
          </ul>
        </Panel>
        <Panel title={t("suppliers")}>
          {vendors.size ? (
            <ul className="divide-y divide-line">{[...vendors.values()].sort((a, b) => "RED AMBER GREEN INSUFFICIENT_DATA".indexOf(a.level) - "RED AMBER GREEN INSUFFICIENT_DATA".indexOf(b.level)).map((v) => (
              <li key={v.gstin} className="flex items-center justify-between gap-3 px-5 py-3">
                <span className="min-w-0"><span className="block truncate font-medium">{v.name}</span><span className="text-[0.82rem] text-ink-3"><span className="mono">{v.gstin}</span> · {t(`vendor_src_${v.source}`)}</span></span>
                <VendorBadge v={v} compact />
              </li>
            ))}</ul>
          ) : <p className="px-5 py-6 text-ink-2">{t("suppliers_none")}</p>}
        </Panel>
        </div>
      </div>
    </>
  );
}
