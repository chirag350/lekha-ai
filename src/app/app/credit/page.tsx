import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import { requireOwner } from "@/lib/guard";
import { billsFor } from "@/lib/queries";
import { creditTotals } from "@/engine/flows/credit";
import { defaultPeriodFor } from "@/engine/flows/returns";
import { monthName, tr } from "@/engine/i18n";
import { formatINR } from "@/gst/money";
import { plain } from "@/lib/plain";
import type { Lang } from "@/db/schema";
import { Panel, PageTitle, FilingChip } from "@/components/app/ui";
import { Chip } from "@/components/brand";
import { Upload2b } from "./Upload2b";
import { vendorScores } from "@/lib/vendors";
import { VendorBadge } from "@/components/app/VendorBadge";
import { dmy } from "@/components/app/BillList";

export default async function Credit() {
  const { business } = await requireOwner();
  const t = await getTranslations("app");
  const lang = (await getLocale()) as Lang;
  const period = defaultPeriodFor(business);
  const [tot, rows, vendors] = await Promise.all([creditTotals(business.id, period), billsFor(business.id), vendorScores(business.id)]);
  const purchases = rows.filter((r) => r.b.kind === "purchase" && r.b.status === "confirmed" && r.check);
  const order = { not_filed: 0, not_checked: 1, filed: 2 } as const;
  purchases.sort((a, b) => order[a.check!.status] - order[b.check!.status] || b.check!.creditPaise - a.check!.creditPaise);
  const R = (p: number) => formatINR(p, lang);
  // Why Lekha suggests rejecting: the bill's own problem, in the owner's language.
  const why = (b: (typeof purchases)[number]["b"], code: string) => {
    const i = b.issues.find((x) => x.code === code);
    return i ? plain(tr(lang, `issue_${i.code}` as Parameters<typeof tr>[1], Object.fromEntries(Object.entries(i.params ?? {}).map(([k, v]) => [k, typeof v === "number" && k !== "rate" ? R(v) : k === "deadline" ? dmy(String(v)) : String(v)])))) : null;
  };
  return (
    <>
      <PageTitle title={t("credit_title", { month: monthName(period, lang) })} />
      <dl className="grid grid-cols-3 overflow-hidden rounded-[var(--radius)] bg-card ring-1 ring-line">
        {[[t("safe"), tot.safe, "text-safe"], [t("risk"), tot.risk, "text-risk"], [t("unchecked"), tot.unchecked, "text-ink-2"]].map(([l, v, c], i) => (
          <div key={l as string} className={`px-4 py-5 sm:px-6 ${i ? "border-l border-line" : ""}`}><dt className="text-[0.88rem] text-ink-2">{l}</dt><dd className={`amount mt-2 text-[clamp(1.3rem,3vw,2.1rem)] ${c}`}>{R(v as number)}</dd></div>
        ))}
      </dl>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
        <Panel>
          <ul className="divide-y divide-line">
            {purchases.map(({ b, check, dec }) => (
              <li key={b.id}>
                <Link href={`/app/bills/${b.id}`} className="grid min-h-16 grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-1.5 px-4 py-3.5 transition-colors duration-150 hover:bg-ground sm:px-5">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{b.partyName}</span>
                    <span className="block text-[0.88rem] text-ink-3"><span className="mono">{b.invoiceNo}</span> · {dmy(b.invoiceDate)}</span>
                    {dec && <span className="block text-[0.85rem] text-ink-2">{t("rec")}: <b className="font-medium text-ink">{t(`rec_${dec.decision ?? dec.recommendation}`)}</b>{!dec.decision && dec.recommendation === "reject" && why(b, dec.reasonCode) ? <span className="text-ink-3"> — {why(b, dec.reasonCode)}</span> : null}</span>}
                  </span>
                  <span className="flex flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                    <span className={`amount text-right text-[1.05rem] sm:order-2 sm:w-24 ${check!.status === "not_filed" ? "text-risk" : ""}`}>{R(check!.creditPaise)}</span>
                    <span className="sm:order-1"><FilingChip status={check!.status} label={t(`status_${check!.status}`)} /></span>
                  </span>
                  <ChevronRight className="size-4 text-ink-3" />
                </Link>
              </li>
            ))}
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
        <Panel title={t("upload_2b")} className="lg:sticky lg:top-6">
          <div className="space-y-4 p-5">
            <p className="text-[0.95rem] text-ink-2">{t("upload_2b_d")}</p>
            <Upload2b />
            {business.isDemo && <Chip tone="amber">{t("demo_tag")}</Chip>}
          </div>
        </Panel>
      </div>
    </>
  );
}
