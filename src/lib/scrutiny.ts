/**
 * Owner Compliance Pack exports: Tally-style Sales/Purchase registers (.xlsx/.csv), TallyPrime XML vouchers,
 * GSTR-1 JSON, and the monthly Compliance & Scrutiny Working File (ZIP): registers, source bills, IMS decisions,
 * credit-note reversal declarations, s.17(5) flags, dated rule citations, Notice Triage drafts, and audit log.
 */
import JSZip from "jszip";
import { and, asc, eq, gte, inArray, lt } from "drizzle-orm";
import { db, t } from "@/db";
import { RULES } from "@/gst/rules-data";
import { returnMonths, returnPeriod, quarterLabel } from "@/gst/qrmp";
import { nextPeriod } from "@/gst/period";
import { paymentDeadline } from "@/gst/payment";
import { getFile } from "@/lib/storage";
import { vendorScores } from "@/lib/vendors";
import { xlsx, csv, type Cell } from "@/lib/xlsx";
import { SIM_BADGE } from "@/portal/badge";
import { buildReturn } from "@/engine/flows/returns";

type Biz = typeof t.businesses.$inferSelect;
type Bill = typeof t.bills.$inferSelect;
const STATES: Record<string, string> = { "07": "Delhi", "27": "Maharashtra", "29": "Karnataka", "33": "Tamil Nadu", "36": "Telangana", "37": "Andhra Pradesh", "32": "Kerala", "24": "Gujarat", "09": "Uttar Pradesh", "19": "West Bengal" };
const rs = (p: number) => Math.round(p) / 100;
const dmy = (d: string | null) => (d ? `${d.slice(8, 10)}-${d.slice(5, 7)}-${d.slice(0, 4)}` : "");
const pos = (c: string | null) => (c ? `${c}-${STATES[c] ?? ""}`.replace(/-$/, "") : "");
const voucher = (b: Bill) => b.docType === "CREDIT_NOTE" ? "Credit Note" : b.docType === "DEBIT_NOTE" ? "Debit Note" : b.kind === "sale" ? "Sales" : "Purchase";
const hsn = (b: Bill) => [...new Set(b.items.map((i) => i.hsn).filter(Boolean))].join(" / ");
const rate = (b: Bill) => [...new Set(b.items.map((i) => i.ratePct).filter((r) => r != null))].join(" / ");
const items = (b: Bill) => b.items.map((i) => i.description).join("; ").slice(0, 250);

function itcEligibility(b: Bill, filing: string | undefined) {
  if (b.docType === "CREDIT_NOTE") return b.imsStatus === "ACCEPTED" || b.imsStatus === "DEEMED_ACCEPTED" ? "Credit note — reversal declared" : "Credit note — not accepted";
  if (b.imsStatus === "REJECTED") return "Rejected in IMS";
  if (b.blockedCreditPaise > 0 && !b.blockedOverrideReason)
    return `Ineligible — ${[...new Set(b.blockedFlags.map((h) => h.citation))].join("; ")}`;
  if (b.blockedFlags.length && b.blockedOverrideReason) return "Eligible — s.17(5) exception claimed";
  if (b.reverseCharge) return "Eligible — reverse charge";
  return filing === "filed" ? "Eligible" : filing === "not_filed" ? "Pending — supplier has not filed" : "Pending — not checked yet";
}

export async function periodData(biz: Biz, asked: string) {
  const period = returnPeriod(asked, biz.filingFrequency);
  const months = returnMonths(period, biz.filingFrequency);
  const bills = await db.query.bills.findMany({ where: and(eq(t.bills.businessId, biz.id), inArray(t.bills.period, months), eq(t.bills.status, "confirmed")),
    orderBy: [asc(t.bills.invoiceDate), asc(t.bills.invoiceNo)] });
  const checks = bills.length ? await db.query.creditChecks.findMany({ where: inArray(t.creditChecks.billId, bills.map((b) => b.id)) }) : [];
  return { period, months, bills, checks, label: biz.filingFrequency === "QRMP" ? quarterLabel(period) : period };
}

export async function registers(biz: Biz, asked: string) {
  const { period, months, bills, checks, label } = await periodData(biz, asked);
  const sales: Cell[][] = [["Voucher Date", "Voucher Type", "Voucher No", "Party Name", "Party GSTIN", "Registration Type", "Place of Supply", "HSN/SAC",
    "Items", "GST Rate %", "Taxable Value", "IGST", "CGST", "SGST", "Cess", "Invoice Value", "Return Period"]];
  const purchases: Cell[][] = [["Voucher Date", "Voucher Type", "Supplier Invoice No", "Supplier Name", "Supplier GSTIN", "Place of Supply", "HSN/SAC", "Items",
    "GST Rate %", "Taxable Value", "IGST", "CGST", "SGST", "Cess", "Invoice Value", "ITC Eligibility", "Blocked ITC (s.17(5))", "s.17(5) Override Reason",
    "IMS Status", "Credit Note Reversal", "Supplier Filing Status", "Reverse Charge", "Payment Status", "Paid", "Paid On", "Rule 37 Pay-By", "Return Period"]];
  for (const b of bills) {
    if (b.docType === "DELIVERY_CHALLAN") continue;
    const tax = [rs(b.taxablePaise), rs(b.igstPaise), rs(b.cgstPaise), rs(b.sgstPaise), rs(b.cessPaise), rs(b.totalPaise)];
    if (b.kind === "sale") {
      sales.push([dmy(b.invoiceDate), voucher(b), b.invoiceNo, b.partyName, b.partyGstin, b.partyGstin ? "Regular" : "Unregistered", pos(b.placeOfSupply),
        hsn(b), items(b), rate(b), ...tax, b.period]);
    } else {
      const c = checks.find((x) => x.billId === b.id);
      purchases.push([dmy(b.invoiceDate), voucher(b), b.invoiceNo, b.partyName, b.partyGstin, pos(b.placeOfSupply), hsn(b), items(b), rate(b), ...tax,
        itcEligibility(b, c?.status), rs(b.blockedCreditPaise), b.blockedOverrideReason, b.imsStatus,
        b.reversalKind ? `${b.reversalKind}${b.reversalKind === "PARTIAL" ? ` ₹${rs(b.reversalPaise)}` : ""}` : "",
        c ? `${c.status} (${c.source})` : "not_checked", b.reverseCharge ? "Yes" : "No", b.paymentStatus, rs(b.paidPaise), dmy(b.paymentDate),
        b.invoiceDate ? dmy(paymentDeadline(b.invoiceDate)) : "", b.period]);
    }
  }
  const ret = await buildReturn(biz.id, period);
  const g = (ret?.data as { gstr3b?: { outward: Record<string, number>; itcAvailable: Record<string, number>; itcBlocked?: Record<string, number>; itcReversed?: Record<string, number>; rcm?: Record<string, number>; cash: Record<string, number>; cashTotal: number } } | undefined)?.gstr3b;
  const line = (name: string, l?: Record<string, number>) => [name, rs(l?.taxable ?? 0), rs(l?.igst ?? 0), rs(l?.cgst ?? 0), rs(l?.sgst ?? 0), rs(l?.cess ?? 0)];
  const summary: Cell[][] = [["GSTR-3B (draft or filed)", "Taxable", "IGST", "CGST", "SGST", "Cess"],
    line("3.1(a) Outward supplies", g?.outward), line("3.1(d) Reverse charge", g?.rcm), line("4A Credit available", g?.itcAvailable),
    line("4B Credit reversed", g?.itcReversed), line("4D Ineligible (s.17(5))", g?.itcBlocked), ["Tax payable in cash", "", rs(g?.cash.igst ?? 0), rs(g?.cash.cgst ?? 0), rs(g?.cash.sgst ?? 0), rs(g?.cash.cess ?? 0)],
    [], ["Business", biz.name], ["GSTIN", biz.gstin], ["Return period", label], ["Months", months.join(", ")], ["Status", ret?.status ?? "no bills"],
    ["Filing reference", ret?.simRef ? `${ret.simRef} (${SIM_BADGE})` : ""], ["GSTR-1 reference", ret?.gstr1Ref ? `${ret.gstr1Ref} (${SIM_BADGE})` : ""]];
  const vendors: Cell[][] = [["Supplier", "GSTIN", "Trust level", "On time", "Late", "Missing", "Bills with evidence", "Evidence"],
    ...[...(await vendorScores(biz.id)).values()].map((v) => [v.name, v.gstin, v.level, v.onTime, v.late, v.missing, v.total, v.source])];
  return { period, months, label, bills, sales, purchases, summary, vendors, ret };
}

export async function registersXlsx(biz: Biz, asked: string) {
  const r = await registers(biz, asked);
  return { label: r.label, buf: await xlsx([{ name: "Sales Register", rows: r.sales }, { name: "Purchase Register", rows: r.purchases },
    { name: "GSTR-3B Summary", rows: r.summary }, { name: "Supplier Trust", rows: r.vendors }]) };
}

export async function scrutinyPack(biz: Biz, asked: string) {
  const r = await registers(biz, asked);
  const zip = new JSZip();
  const start = `${r.months[0]}-01`, end = `${nextPeriod(nextPeriod(r.months[r.months.length - 1]))}-01`;
  zip.file("README.txt", [
    `Compliance Pack — ${biz.name} (${biz.gstin ?? "no GSTIN"}) — ${r.label}`,
    `Generated ${new Date().toISOString()} by Lekha.ai for your CA, bookkeeper, or audit records.`, "",
    "registers.xlsx / *.csv     Sales and purchase registers (Tally Excel-import layout), GSTR-3B summary, supplier trust scores.",
    "tally_vouchers.xml         TallyPrime-compatible XML vouchers for all Sales and Purchase invoices in the period.",
    "reconciliation_summary.txt Plain-language summary of sales, output tax, safe ITC, blocked credit, and cash payable.",
    "bills/                     The source bill files as received (photo/PDF).",
    "ims_decisions.csv          Accept / reject / pending per supplier record, who acted and when, credit-note reversal declarations.",
    "blocked_credit_17_5.csv    Section 17(5) flags with the exact clause, and any written override (who, when, why).",
    "rule_citations.csv       The dated GST rules Lekha relies on, in force during this period, with sources.",
    "notices/                 Notice Triage reconciliations and draft replies (signed or not).",
    "audit_log.csv            The append-only audit log for the period (who did what, how they were verified).",
    "return/                  GSTR-3B / GSTR-1 data. Filing references come from the " + SIM_BADGE + " and are not real ARNs.", "",
    "Numbers come from tested code; nothing is invented. Supplier filing status comes only from GSTR-2B uploads, a person's mark, or labelled demo data.",
  ].join("\n"));
  zip.file("registers.xlsx", await xlsx([{ name: "Sales Register", rows: r.sales }, { name: "Purchase Register", rows: r.purchases },
    { name: "GSTR-3B Summary", rows: r.summary }, { name: "Supplier Trust", rows: r.vendors }]));
  zip.file("sales_register.csv", csv(r.sales));
  zip.file("purchase_register.csv", csv(r.purchases));
  zip.file("supplier_trust.csv", csv(r.vendors));

  for (const b of r.bills) {
    if (!b.filePath) continue;
    try {
      const ext = b.filePath.split(".").pop() ?? "bin";
      zip.file(`bills/${voucher(b).replace(/ /g, "_")}_${(b.invoiceNo ?? "no-number").replace(/[^\w.-]/g, "_")}_${b.id.slice(0, 8)}.${ext}`, await getFile(b.filePath));
    } catch { /* file not available in storage: listed in the registers anyway */ }
  }
  const purchases = r.bills.filter((b) => b.kind === "purchase" && b.docType !== "DELIVERY_CHALLAN");
  const audit = await db.select().from(t.auditLog).where(and(eq(t.auditLog.businessId, biz.id), gte(t.auditLog.createdAt, new Date(`${start}T00:00:00+05:30`)), lt(t.auditLog.createdAt, new Date(`${end}T00:00:00+05:30`))))
    .orderBy(asc(t.auditLog.createdAt));
  // Only the people who appear in this period's records.
  const ids = [...new Set([...purchases.flatMap((b) => [b.imsActedBy, b.blockedOverrideBy]), ...audit.flatMap((a) => [a.actorId, a.onBehalfOf])].filter(Boolean))] as string[];
  const users = new Map((ids.length ? await db.query.users.findMany({ where: inArray(t.users.id, ids), columns: { id: true, name: true, role: true } }) : [])
    .map((u) => [u.id, `${u.name ?? "—"} (${u.role})`]));
  zip.file("ims_decisions.csv", csv([["Supplier", "GSTIN", "Document", "Number", "Date", "IMS Status", "Acted By", "Acted At", "Credit Note Reversal", "Reversal Amount"],
    ...purchases.map((b) => [b.partyName, b.partyGstin, voucher(b), b.invoiceNo, dmy(b.invoiceDate), b.imsStatus, b.imsActedBy ? users.get(b.imsActedBy) : "",
      b.imsActedAt?.toISOString() ?? "", b.reversalKind ?? "", b.reversalKind ? rs(b.reversalPaise) : ""])]));
  zip.file("blocked_credit_17_5.csv", csv([["Supplier", "Number", "Item", "Clause", "Exception allowed when", "Blocked Credit", "Override Reason", "Override By", "Override At"],
    ...purchases.flatMap((b) => b.blockedFlags.map((h) => [b.partyName, b.invoiceNo, b.items[h.itemIndex]?.description ?? "", h.citation, h.exception, rs(b.blockedCreditPaise),
      b.blockedOverrideReason ?? "", b.blockedOverrideBy ? users.get(b.blockedOverrideBy) : "", b.blockedOverrideAt?.toISOString() ?? ""]))]));
  const inForce = RULES.filter((x) => x.effectiveFrom < end && (!x.effectiveTo || x.effectiveTo > start));
  zip.file("rule_citations.csv", csv([["Code", "Title", "Source", "Effective From", "Effective To", "Link"],
    ...inForce.map((x) => [x.code, x.title, x.sourceName, x.effectiveFrom, x.effectiveTo ?? "", x.sourceUrl])]));

  const notices = await db.query.notices.findMany({ where: eq(t.notices.businessId, biz.id) });
  const inPack = notices.filter((x) => (x.period && r.months.includes(x.period)) || (x.issuedOn && x.issuedOn >= start && x.issuedOn < end));
  // A notice can be about an earlier month: look its bills up directly.
  const noticeBillIds = [...new Set(inPack.flatMap((n) => (n.explanations as { billIds: string[] }[]).flatMap((e) => e.billIds)))];
  const noticeBills = noticeBillIds.length ? await db.query.bills.findMany({ where: inArray(t.bills.id, noticeBillIds), columns: { id: true, invoiceNo: true } }) : [];
  for (const n of inPack) {
    const name = `notices/${n.noticeType ?? "notice"}_${(n.refNo ?? n.id.slice(0, 8)).replace(/[^\w.-]/g, "_")}`;
    zip.file(`${name}_reconciliation.csv`, csv([["Item", "Amount", "Bills"], ["Amount in notice", rs(n.gapPaise), ""],
      ...(n.explanations as { kind: string; usedPaise?: number; amountPaise: number; billIds: string[] }[]).map((e) => [`Explained: ${e.kind}`, rs(e.usedPaise ?? e.amountPaise),
        e.billIds.map((id) => noticeBills.find((b) => b.id === id)?.invoiceNo ?? id.slice(0, 8)).join(" ")]),
      ["Pay via DRC-03", rs(n.drc03Paise), ""], ["Status", n.status, ""], ["Signed reference", n.simRef ? `${n.simRef} (${SIM_BADGE})` : "", ""]]));
    zip.file(`${name}_draft_reply.txt`, ((n.reply as { draft?: string } | null)?.draft ?? "") + (n.status === "replied" ? `\n\n[Sent via ${SIM_BADGE}, ref ${n.simRef}]` : "\n\n[DRAFT — verify with a qualified CA before filing]"));
  }
  const esc = (s: string | null | undefined) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const tallyVouchers = r.bills.filter((b) => b.docType !== "DELIVERY_CHALLAN").map((b) => {
    const dt = (b.invoiceDate ?? `${r.period}-01`).replace(/-/g, "");
    const vtype = voucher(b);
    const sign = b.kind === "sale" ? 1 : -1;
    const partyAmt = (rs(b.totalPaise) * -sign).toFixed(2);
    const taxAmt = (rs(b.taxablePaise) * sign).toFixed(2);
    return `      <TALLYMESSAGE xmlns:UDF="TallyUDF">
        <VOUCHER VCHTYPE="${esc(vtype)}" ACTION="Create">
          <DATE>${dt}</DATE>
          <VOUCHERNUMBER>${esc(b.invoiceNo ?? b.id.slice(0, 8))}</VOUCHERNUMBER>
          <PARTYLEDGERNAME>${esc(b.partyName ?? "Cash")}</PARTYLEDGERNAME>
          <PARTYGSTIN>${esc(b.partyGstin ?? "")}</PARTYGSTIN>
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>${esc(b.partyName ?? "Cash")}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>${b.kind === "sale" ? "Yes" : "No"}</ISDEEMEDPOSITIVE>
            <AMOUNT>${partyAmt}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>${b.kind === "sale" ? "GST Sales" : "GST Purchases"}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>${b.kind === "sale" ? "No" : "Yes"}</ISDEEMEDPOSITIVE>
            <AMOUNT>${taxAmt}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>
        </VOUCHER>
      </TALLYMESSAGE>`;
  }).join("\n");
  zip.file("tally_vouchers.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<ENVELOPE>\n  <HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER>\n  <BODY>\n    <IMPORTDATA>\n      <REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC>\n      <REQUESTDATA>\n${tallyVouchers}\n      </REQUESTDATA>\n    </IMPORTDATA>\n  </BODY>\n</ENVELOPE>\n`);
  zip.file("reconciliation_summary.txt", r.summary.map((row) => row.map((c) => c ?? "").join(" | ")).join("\n"));
  zip.file("audit_log.csv", csv([["When", "Action", "Actor", "Actor Role", "Verification", "On Behalf Of", "Verified At", "Details"],
    ...audit.map((a) => [a.createdAt.toISOString(), a.action, a.actorId ? users.get(a.actorId) ?? a.actorId : "system", a.actorRole, a.verificationMethod,
      a.onBehalfOf ? users.get(a.onBehalfOf) ?? a.onBehalfOf : "", a.verifiedAt?.toISOString() ?? "", JSON.stringify(a.meta)])]));
  if (r.ret) {
    const d = r.ret.data as { gstr3b?: unknown; gstr1?: unknown; gstr1Json?: unknown; preflight?: unknown };
    zip.file("return/gstr3b.json", JSON.stringify({ period: r.period, label: r.label, status: r.ret.status, filingRef: r.ret.simRef, gstr1Ref: r.ret.gstr1Ref,
      refsAre: SIM_BADGE, gstr3b: d.gstr3b, preflight: d.preflight }, null, 2));
    if (d.gstr1Json) zip.file("return/gstr1_portal.json", JSON.stringify(d.gstr1Json, null, 2));
  }
  return { label: r.label, buf: await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }) };
}
