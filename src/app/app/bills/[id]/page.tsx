import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, desc } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { AlertTriangle, ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireOwner } from "@/lib/guard";
import { formatINR } from "@/gst/money";
import { plain } from "@/lib/plain";
import { tr, dateTime } from "@/engine/i18n";
import { rule37Status } from "@/gst/payment";
import { effectiveImsStatus, gstr2bDate } from "@/gst/ims";
import { expiryStage, partBRequired } from "@/gst/eway";
import { section129 } from "@/gst/penalty";
import { blockedCredit } from "@/gst/blocked";
import { todayIST } from "@/gst/period";
import { Panel, FilingChip } from "@/components/app/ui";
import { dmy } from "@/components/app/BillList";
import { BillActions } from "./BillActions";
import { vendorScores } from "@/lib/vendors";
import { VendorBadge } from "@/components/app/VendorBadge";

export default async function BillPage({ params }: { params: Promise<{ id: string }> }) {
  const { business } = await requireOwner();
  const { id } = await params;
  const t = await getTranslations("app");
  const lang = (await getLocale()) as Lang;
  const b = await db.query.bills.findFirst({ where: and(eq(T.bills.id, id), eq(T.bills.businessId, business.id)) });
  if (!b) notFound();
  const [check, dec, reminder, eway, ret] = await Promise.all([
    db.query.creditChecks.findFirst({ where: eq(T.creditChecks.billId, id) }),
    db.query.billDecisions.findFirst({ where: eq(T.billDecisions.billId, id) }),
    db.query.supplierReminders.findFirst({ where: eq(T.supplierReminders.billId, id), orderBy: desc(T.supplierReminders.createdAt) }),
    db.query.ewayBills.findFirst({ where: eq(T.ewayBills.billId, id) }),
    b.period ? db.query.gstReturns.findFirst({ where: and(eq(T.gstReturns.businessId, business.id), eq(T.gstReturns.period, b.period)) }) : Promise.resolve(null),
  ]);
  const tax = b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise;
  const R = (p: number) => formatINR(p, lang);
  const vendor = b.kind === "purchase" && b.partyGstin ? (await vendorScores(business.id, [b.partyGstin])).get(b.partyGstin) : undefined;
  const today = todayIST();
  const isCN = b.docType === "CREDIT_NOTE";
  const ims = b.imsStatus && b.period ? effectiveImsStatus({ status: b.imsStatus, docType: isCN ? "credit_note" : "invoice", period: b.period, today, freq: business.filingFrequency }) : null;
  const creditable = b.kind === "purchase" && (b.docType === "PURCHASE" || b.docType === "DEBIT_NOTE");
  const pay = creditable && b.invoiceDate
    ? rule37Status({ invoiceDate: b.invoiceDate, today, totalPaise: b.totalPaise, paidPaise: b.paidPaise, creditPaise: tax - b.blockedCreditPaise }) : null;
  const ewayStage = eway?.validUntil && eway.status === "generated" ? expiryStage(eway.validUntil, new Date()) : null;
  const exp = section129({ taxPaise: tax, valuePaise: b.totalPaise });
  const kindLabel = b.docType === "CREDIT_NOTE" ? t("kind_credit_note") : b.docType === "DEBIT_NOTE" ? t("kind_debit_note") : b.docType === "DELIVERY_CHALLAN" ? t("kind_challan") : b.kind ? t(`kind_${b.kind}`) : "—";
  const fields: [string, string][] = [
    [t("party"), b.partyName ?? "—"], ["GSTIN", b.partyGstin ?? "—"], [t("bill_no"), b.invoiceNo ?? "—"], [t("date"), dmy(b.invoiceDate)],
    [t("taxable"), R(b.taxablePaise)], ["CGST", R(b.cgstPaise)], ["SGST", R(b.sgstPaise)], ["IGST", R(b.igstPaise)], [t("total"), R(b.totalPaise)],
  ];
  const issueText = (code: string, params?: Record<string, string | number>) =>
    plain(tr(lang, `issue_${code}` as Parameters<typeof tr>[1], Object.fromEntries(Object.entries(params ?? {}).map(([k, v]) => [k, typeof v === "number" && k !== "rate" ? R(v) : k === "deadline" ? dmy(String(v)) : String(v)]))));

  return (
    <>
      <Link href="/app/bills" className="mb-5 inline-flex min-h-10 items-center gap-1.5 rounded-lg pr-2 font-medium text-ink-2 transition-colors duration-150 hover:text-ink"><ArrowLeft className="size-4" />{t("bills")}</Link>
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className={`inline-flex rounded-md px-2 py-0.5 text-[0.85rem] font-medium ${b.kind === "sale" ? "bg-blue-soft text-blue" : "bg-ground-2 text-ink-2"}`}>{kindLabel}</span>
          <h1 className="headline mt-2 text-[1.75rem] sm:text-[2.1rem]">{b.partyName ?? "—"}</h1>
          <p className="mt-1 text-ink-2"><span className="mono">{b.invoiceNo}</span> · {dmy(b.invoiceDate)}</p>
        </div>
        <div className="sm:text-right"><div className="text-[0.9rem] text-ink-2">{t("total")}</div><div className="amount mt-1 text-[2.3rem]">{R(b.totalPaise)}</div><div className="tnum mt-1 text-ink-2">{t("tax")} {R(tax)}</div></div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 [&>*]:min-w-0">
        <div className="space-y-6 lg:col-span-3">
          <Panel>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 p-5 sm:grid-cols-3">
              {fields.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-[0.85rem] text-ink-3">{k}</dt><dd className={`mt-0.5 font-medium break-words ${k === "GSTIN" ? "mono" : "tnum"}`}>{v}</dd></div>)}
            </dl>
            {b.items.length > 0 && (
              <div className="border-t border-line px-5 py-4">
                {b.items.map((i, n) => (
                  <div key={n} className="flex justify-between gap-4 py-1 text-[0.95rem]"><span>{i.description}{i.hsn ? <span className="text-ink-3"> · HSN {i.hsn}</span> : null}{i.ratePct != null ? <span className="text-ink-3"> · {i.ratePct}%</span> : null}</span><span className="tnum">{R(i.taxablePaise)}</span></div>
                ))}
              </div>
            )}
          </Panel>
          <Panel title={t("problems")}>
            {b.issues.length ? (
              <ul className="divide-y divide-line">{b.issues.map((i, n) => <li key={n} className="flex gap-3 px-5 py-3.5"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-risk" />{issueText(i.code, i.params)}</li>)}</ul>
            ) : <p className="flex items-center gap-2 px-5 py-5 text-ink-2"><CheckCircle2 className="size-5 text-safe" />{t("no_problems")}</p>}
          </Panel>
        </div>
        <div className="space-y-6 lg:col-span-2">
          {check && (
            <Panel title={t("credit")}>
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between"><span className="amount text-[2rem]">{R(check.creditPaise)}</span><FilingChip status={check.status} label={t(`status_${check.status}`)} /></div>
                {check.source !== "none" && <p className="text-[0.88rem] text-ink-3">{t(`source_${check.source}`)}</p>}
                {vendor && <div className="border-t border-line pt-3"><p className="mb-1 text-[0.85rem] font-medium">{t("vendor_title")}</p><VendorBadge v={vendor} /></div>}
              </div>
            </Panel>
          )}
          <BillActions
            id={b.id} status={b.status} kind={b.kind} needsKind={b.missing.includes("kind")} docType={b.docType}
            lockedByReturn={ret?.status === "filed"}
            editable={{
              kind: b.kind, partyName: b.partyName ?? "", partyGstin: b.partyGstin ?? "",
              invoiceNo: b.invoiceNo ?? "", invoiceDate: b.invoiceDate ?? "",
              taxable: String(b.taxablePaise / 100), cgst: String(b.cgstPaise / 100),
              sgst: String(b.sgstPaise / 100), igst: String(b.igstPaise / 100), total: String(b.totalPaise / 100),
            }}
            filing={check?.status ?? null} rec={dec?.recommendation ?? null} decision={dec?.decision ?? null}
            ims={ims} imsDate={b.period ? dmy(gstr2bDate(b.period, business.filingFrequency)) : null} reversal={isCN && b.reversalKind ? R(b.reversalPaise) : null}
            reminder={reminder?.text ?? null}
            blocked={b.blockedFlags.length ? {
              amount: R(blockedCredit({ items: b.items, taxPaise: tax }, b.blockedFlags)), cites: [...new Set(b.blockedFlags.map((h) => h.citation))].join("; "),
              items: b.blockedFlags.map((h) => ({ text: b.items[h.itemIndex]?.description ?? "", cite: h.citation, exception: h.exception })), override: b.blockedOverrideReason,
            } : null}
            payment={pay ? { status: b.paymentStatus, paid: R(b.paidPaise), deadline: dmy(pay.deadline), daysLeft: Math.max(0, pay.daysLeft), overdue: pay.alert === "overdue", reverse: R(pay.reversalPaise) } : null}
            eway={eway ? {
              id: eway.id, status: eway.status, distance: eway.distanceKm, vehicle: eway.vehicleNo, ref: eway.simRef,
              until: eway.validUntil ? dateTime(eway.validUntil, lang) : null, stage: ewayStage,
              partB: partBRequired({ interState: eway.interState ?? false, distanceKm: eway.distanceKm ?? 1 }),
              exposure: eway.status === "generated" ? { forward: R(exp.ownerComesForward), absent: R(exp.ownerAbsent), clerical: R(exp.clericalOnly) } : null,
            } : null}
          />
          {b.filePath && (
            <Panel title={t("view_file")} action={<a href={`/api/files/${b.filePath}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[0.95rem] font-medium text-blue"><ExternalLink className="size-4" />{t("open_tab")}</a>}>
              {b.fileMime?.includes("pdf")
                ? <iframe src={`/api/files/${b.filePath}#toolbar=0`} title={t("view_file")} className="h-[520px] w-full rounded-b-[var(--radius)]" />
                // eslint-disable-next-line @next/next/no-img-element
                : <img src={`/api/files/${b.filePath}`} alt={t("view_file")} className="max-h-[520px] w-full rounded-b-[var(--radius)] object-contain" />}
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
