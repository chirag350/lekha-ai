import Link from "next/link";
import { and, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { Download, FileJson, FileSpreadsheet, FolderArchive } from "lucide-react";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { buildReturn, type GstReturn } from "@/engine/flows/returns";
import { buildGstr3b } from "@/gst/returns";
import { formatINR } from "@/gst/money";
import { monthName, tr } from "@/engine/i18n";
import type { PreflightIssue } from "@/gst/preflight";
import { Panel, PageTitle } from "./ui";
import { Chip, SimBadge } from "@/components/brand";
import { RcmButtons, Gstr1Box, FrequencyToggle } from "./ReturnActions";
import { quarterEnd, quarterLabel, type DueDate } from "@/gst/qrmp";
import { dmy } from "./BillList";
import { ApproveBox } from "./ApproveBox";
import { PortalGuide } from "./PortalGuide";
import { portalGuide } from "@/engine/portalguide";

/** True for a few seconds after filing or approval, so the status stamp lands once. */
type Data = { gstr3b: ReturnType<typeof buildGstr3b>; dueDate: string; preflight?: PreflightIssue[]; locked?: boolean; gstr1a?: { billId: string; at: string }[];
  frequency?: "MONTHLY" | "QRMP"; months?: string[]; quarter?: string | null; dues?: (DueDate & { month: string })[]; iff?: { month: string; due: string; billIds: string[] }[];
  bills: Record<string, { no: string | null; party: string | null; total: number; kind: string }> };

export async function ReturnView({ business, period: asked, base }: { business: { id: string; gstin: string | null; isDemo: boolean; filingFrequency: "MONTHLY" | "QRMP" }; period: string; mode?: "owner"; base: string }) {
  const t = await getTranslations("app");
  const lang = (await getLocale()) as Lang;
  const R = (p: number) => formatINR(p, lang);
  const RP = (p: number) => formatINR(p, lang, { paise: true });
  const r: GstReturn | null = await buildReturn(business.id, asked);
  const periods = (await db.selectDistinct({ p: T.bills.period }).from(T.bills)
    .where(and(eq(T.bills.businessId, business.id), eq(T.bills.status, "confirmed"), isNotNull(T.bills.period),
      sql`${T.bills.docType} is distinct from 'DELIVERY_CHALLAN'`)).orderBy(sql`1 desc`)).map((x) => x.p!).slice(0, 12);
  const qrmp = business.filingFrequency === "QRMP";
  const period = qrmp ? quarterEnd(asked) : asked;
  if (qrmp) periods.splice(0, periods.length, ...new Set(periods.map(quarterEnd)));
  const pendingBills = await db.query.bills.findMany({
    where: and(
      eq(T.bills.businessId, business.id),
      eq(T.bills.period, period),
      eq(T.bills.kind, "purchase"),
      inArray(T.bills.status, ["needs_info", "needs_confirm"]),
      sql`${T.bills.docType} is distinct from 'DELIVERY_CHALLAN'`,
    ),
  });
  const pendingGstPaise = pendingBills.reduce((s, b) => s + b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise, 0);
  const label = (p: string) => (qrmp ? quarterLabel(p) : monthName(p, lang));
  const month = label(period);
  const picker = (
    <nav className="flex gap-1 overflow-x-auto rounded-xl bg-ground-2 p-1 ring-1 ring-line" aria-label={t("period")}>
      {(periods.includes(period) ? periods : [period, ...periods]).map((p) => (
        <Link key={p} href={`${base}/${p}`} aria-current={p === period ? "page" : undefined} className={`inline-flex min-h-9 items-center whitespace-nowrap rounded-lg px-3.5 text-[0.9rem] font-medium ${p === period ? "bg-band text-band-ink" : "text-ink-2"}`}>{label(p)}</Link>
      ))}
    </nav>
  );
  if (!r) return (<><PageTitle title={t("return_title", { month })} right={picker} /><Panel><p className="px-5 py-10 text-center text-ink-2">{t("no_return", { month })}</p></Panel></>);
  const d = r.data as unknown as Data;
  const g = d.gstr3b;
  const sumT = (l: { igst: number; cgst: number; sgst: number; cess: number }) => l.igst + l.cgst + l.sgst + l.cess;
  const lines = [
    { k: "r_sales", line: g.outward, amount: g.outward.taxable, sub: `${t("tax")} ${R(sumT(g.outward))}` },
    { k: "r_itc", line: g.itcAvailable, amount: sumT(g.itcAvailable), tone: "text-safe" },
    { k: "r_waiting", line: g.itcWaiting, amount: sumT(g.itcWaiting), tone: "text-risk" },
    { k: "r_rejected", line: g.itcRejected, amount: sumT(g.itcRejected), tone: "text-ink-3" },
    ...(g.itcBlocked?.billIds.length ? [{ k: "r_blocked", line: g.itcBlocked, amount: sumT(g.itcBlocked), tone: "text-risk" }] : []),
    ...(g.itcReversed?.billIds.length ? [{ k: "r_reversed", line: g.itcReversed, amount: sumT(g.itcReversed), tone: "text-risk" }] : []),
    ...(g.rcm?.billIds.length ? [{ k: "r_rcm", line: g.rcm, amount: sumT(g.rcm), tone: "" }] : []),
  ] as const;
  const pf = d.preflight ?? [];
  const nos = (ids: string[]) => ids.map((id) => d.bills[id]?.no ?? "?").slice(0, 5).join(", ");
  const pfText = (i: PreflightIssue) => tr(lang, `pf_${i.code}` as Parameters<typeof tr>[1],
    { bills: nos(i.billIds), ...Object.fromEntries(Object.entries(i.params ?? {}).map(([k, v]) => [k, typeof v === "number" ? R(v) : v])) });
  return (
    <>
      <PageTitle title={t("return_title", { month })} sub={t("return_due", { date: dmy(d.dueDate) })} badge={t("return")} icon={<FileSpreadsheet className="size-3.5 text-ink" />} right={picker} />
      <div className={`mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3.5 ring-1 ${r.status === "filed" ? "bg-safe-soft/75 text-safe ring-safe/30" : r.status === "approved" ? "bg-blue-soft/75 text-blue ring-blue/25" : "bg-mark-soft/80 text-ink ring-[#e6c46a]"}`}>
        <div className="flex items-center gap-2.5">
          <Chip tone={r.status === "filed" ? "safe" : r.status === "approved" ? "blue" : "amber"}>{t(r.status === "filed" ? "filed" : r.status === "approved" ? "approved" : "draft")}</Chip>
          <span className="text-[0.92rem] font-medium">{t("return_due", { date: dmy(d.dueDate) })}</span>
        </div>
        <span className="amount text-[1.15rem]">{t("cash")}: {R(g.cashTotal)}</span>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 [&>*]:min-w-0">
        <div className="min-w-0 space-y-6 lg:col-span-3">
          <Panel>
            <ul className="divide-y divide-line">
              {lines.map((l) => (
                <li key={l.k}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 px-5 py-4 hover:bg-ground-2/50 [&::-webkit-details-marker]:hidden">
                      <span><span className="block text-[1.02rem]">{t(l.k)}</span><span className="text-[0.85rem] text-ink-3 underline decoration-dotted underline-offset-4">{t("r_bills", { count: l.line.billIds.length })}</span></span>
                      <span className="text-right"><span className={`amount block text-[1.6rem] ${"tone" in l ? l.tone : ""}`}>{R(l.amount)}</span>{"sub" in l && <span className="tnum text-[0.85rem] text-ink-3">{l.sub}</span>}</span>
                    </summary>
                    <div className="flex flex-wrap gap-2 bg-amber-soft/40 px-5 py-3">
                      {l.line.billIds.map((id) => (
                        <Link key={id} href={`/app/bills/${id}`} className="rounded-md bg-card px-2 py-1 text-[0.85rem] font-medium ring-1 ring-line-strong hover:ring-ink-3">
                          {d.bills[id]?.no ?? "?"} · <span className="tnum">{R(d.bills[id]?.total ?? 0)}</span>
                        </Link>
                      ))}
                      {!l.line.billIds.length && <span className="text-[0.85rem] text-ink-3">—</span>}
                    </div>
                  </details>
                </li>
              ))}
              {pendingBills.length > 0 && (
                <li>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 px-5 py-4 hover:bg-ground-2/50 [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="block text-[1.02rem]">Pending confirmation (not in Safe ITC)</span>
                        <span className="text-[0.85rem] text-amber underline decoration-dotted underline-offset-4">
                          {pendingBills.some((b) => b.missing.includes("invoiceNo")) ? "Pending confirmation (faded bill number)" : `${pendingBills.length} bill(s) awaiting review`}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="amount block text-[1.45rem] text-amber">{R(pendingGstPaise)}</span>
                        <span className="text-[0.82rem] text-ink-3">excluded</span>
                      </span>
                    </summary>
                    <div className="flex flex-wrap gap-2 bg-amber-soft/40 px-5 py-3">
                      {pendingBills.map((b) => (
                        <Link key={b.id} href={`/app/bills/${b.id}`} className="rounded-md bg-card px-2 py-1 text-[0.85rem] font-medium ring-1 ring-line-strong hover:ring-ink-3">
                          {b.partyName ?? "?"} ({b.invoiceNo ?? "faded"}) · <span className="tnum">{R(b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise)}</span>
                        </Link>
                      ))}
                    </div>
                  </details>
                </li>
              )}
            </ul>
          </Panel>
          <Panel title={t("preflight")}>
            {pf.length ? (
              <ul className="divide-y divide-line">
                {pf.map((i, n) => (
                  <li key={n} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-[0.95rem]">
                    <span>{pfText(i)}</span>
                    {i.code === "rcm_check" && r.status === "draft" && (
                      <span className="flex flex-col gap-1.5">{i.billIds.slice(0, 5).map((id) => (
                        <span key={id} className="flex items-center gap-2 text-[0.85rem]">{d.bills[id]?.no}<RcmButtons billId={id} /></span>
                      ))}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : <p className="px-5 py-4 text-ink-2">{t("pf_ok")}</p>}
            {d.locked && <p className="border-t border-line px-5 py-3 text-[0.88rem] text-ink-3">{t("locked_note")}</p>}
          </Panel>
          <Panel title={t("r_cash")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] text-[0.95rem]">
                <thead><tr className="text-left text-[0.82rem] text-ink-3"><th className="px-5 py-2 font-medium"></th>{["IGST", "CGST", "SGST", "Cess"].map((h) => <th key={h} className="px-3 py-2 text-right font-medium">{h}</th>)}</tr></thead>
                <tbody className="tnum">
                  <tr className="border-t border-line"><td className="px-5 py-2.5">{t("r_used")}</td>{(["igst", "cgst", "sgst", "cess"] as const).map((k) => <td key={k} className="px-3 py-2.5 text-right">{RP(g.creditUsed[k])}</td>)}</tr>
                  <tr className="border-t border-line"><td className="px-5 py-2.5">{t("cash")}</td>{(["igst", "cgst", "sgst", "cess"] as const).map((k) => <td key={k} className="px-3 py-2.5 text-right">{RP(g.cash[k])}</td>)}</tr>
                </tbody>
              </table>
            </div>
            <div className="flex items-baseline justify-between rounded-b-[var(--radius)] bg-band px-5 py-4 text-band-ink">
              <span className="font-medium">{t("r_cash")}</span><span className="amount text-[2rem]">{R(g.cashTotal)}</span>
            </div>
          </Panel>
          {r.status !== "filed" && <PortalGuide guide={portalGuide(r, lang, { demo: business.isDemo })} />}
        </div>
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Panel>
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <Chip tone={r.status === "filed" ? "safe" : r.status === "approved" ? "blue" : "amber"}>{t(r.status === "filed" ? "filed" : r.status === "approved" ? "approved" : "draft")}</Chip>
                {r.simRef && <span className="text-[0.85rem] text-ink-3">{t("sim_ref")}: <b className="text-ink">{r.simRef}</b></span>}
              </div>
              {(r.simRef || r.gstr1Ref) && <SimBadge />}
              <div className="space-y-2 rounded-xl bg-ground p-3 ring-1 ring-line">
                <p className="text-[0.88rem] font-medium">{t("filing")}{qrmp && d.months ? ` · ${d.months.map((m) => monthName(m, lang)).join(", ")}` : ""}</p>
                <FrequencyToggle value={business.filingFrequency} />
                {!!d.dues?.length && (
                  <ul className="space-y-0.5 text-[0.85rem] text-ink-2">{d.dues.map((x) => (
                    <li key={`${x.kind}-${x.due}`} className="flex justify-between gap-2"><span>{t(`due_${x.kind}`)}{x.optional ? ` (${t("optional")})` : ""}</span><span className="tnum">{dmy(x.due)}</span></li>
                  ))}</ul>
                )}
                {d.iff?.filter((x) => x.billIds.length).map((x) => (
                  <p key={x.month} className="text-[0.85rem] text-ink-3">{t("iff_note", { month: monthName(x.month, lang), count: x.billIds.length, date: dmy(x.due) })}</p>
                ))}
              </div>
              {r.gstr1Ref && <p className="text-[0.9rem] text-ink-2">{t("gstr1_filed", { ref: r.gstr1Ref })}</p>}
              {!r.gstr1FiledAt && r.status === "draft" && (
                <div className="space-y-2 rounded-xl bg-ground p-3 ring-1 ring-line">
                  <p className="text-[0.88rem] text-ink-2">{t("gstr1_hint")}</p>
                  <Gstr1Box period={period} demo={business.isDemo} />
                </div>
              )}
              {!!d.gstr1a?.length && (
                <div className="rounded-xl bg-amber-soft/40 p-3 text-[0.9rem]">
                  <p className="font-medium">{t("gstr1a_title")}</p>
                  <p className="text-ink-2">{d.gstr1a.map((x) => d.bills[x.billId]?.no ?? "?").join(", ")}</p>
                </div>
              )}
              {r.status === "draft" && <ApproveBox period={period} returnId={r.id} mode="owner" demo={business.isDemo} />}
              <div className="grid gap-2">
                <a href={`/api/export/${business.id}/${period}/compliance-pack.zip`} className="press inline-flex items-center justify-center gap-2 rounded-full bg-band px-4 py-3 font-medium text-band-ink"><FolderArchive className="size-4" />{t("export_zip")}</a>
                <a href={`/api/returns/${r.id}/pdf`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-card px-4 py-2.5 font-medium ring-1 ring-line-strong hover:ring-ink-3"><Download className="size-4" />{t("download_pdf")}</a>
                <a href={`/api/export/${business.id}/${period}/registers.xlsx`} className="inline-flex items-center gap-2 rounded-xl bg-card px-4 py-2.5 font-medium ring-1 ring-line-strong hover:ring-ink-3"><FileSpreadsheet className="size-4" />{t("export_xlsx")}</a>
                {business.gstin && <a href={`/api/returns/${r.id}/gstr1.json`} className="inline-flex items-center gap-2 rounded-xl bg-card px-4 py-2.5 font-medium ring-1 ring-line-strong hover:ring-ink-3"><FileJson className="size-4" />{t("download_json")}</a>}
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
