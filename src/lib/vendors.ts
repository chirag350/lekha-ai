import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { db, t } from "@/db";
import { nextPeriod } from "@/gst/period";
import { classifyInvoice, trustScore, type FilingRecord, type TrustLevel } from "@/gst/vendor";

export type VendorScore = { gstin: string; name: string; level: TrustLevel; onTime: number; late: number; missing: number; total: number; source: "gstr2b" | "demo" | "none" };
const normInv = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/^0+/, "");

/**
 * Trust scores for every supplier of a business, from uploaded GSTR-2B data; for the labelled demo businesses, the
 * demo filing statuses count too and the score says "demo". Nothing else is used.
 */
export async function vendorScores(businessId: string, onlyGstins?: string[]): Promise<Map<string, VendorScore>> {
  const bills = await db.query.bills.findMany({ where: and(eq(t.bills.businessId, businessId), eq(t.bills.kind, "purchase"), eq(t.bills.status, "confirmed"),
    inArray(t.bills.docType, ["PURCHASE", "DEBIT_NOTE"]), isNotNull(t.bills.partyGstin), isNotNull(t.bills.period),
    ...(onlyGstins?.length ? [inArray(t.bills.partyGstin, onlyGstins)] : [])) });
  if (!bills.length) return new Map();
  const uploaded = (await db.query.gstr2bUploads.findMany({ where: eq(t.gstr2bUploads.businessId, businessId) })).map((u) => u.period).filter(Boolean) as string[];
  const entries = await db.query.gstr2bEntries.findMany({ where: and(eq(t.gstr2bEntries.businessId, businessId), inArray(t.gstr2bEntries.supplierGstin, [...new Set(bills.map((b) => b.partyGstin!))])) });
  const demo = await db.query.creditChecks.findMany({ where: and(inArray(t.creditChecks.billId, bills.map((b) => b.id)), eq(t.creditChecks.source, "demo")) });
  const by = new Map<string, { name: string; recs: FilingRecord[]; demo: boolean; real: boolean }>();
  for (const b of bills) {
    const g = b.partyGstin!;
    const cur = by.get(g) ?? { name: b.partyName ?? g, recs: [], demo: false, real: false };
    const seenIn = b.invoiceNo ? entries.filter((e) => e.supplierGstin === g && normInv(e.invoiceNo) === normInv(b.invoiceNo!)).map((e) => e.period) : [];
    let r = classifyInvoice({ period: b.period!, seenIn, uploaded, nextPeriod: nextPeriod(b.period!) });
    if (r) cur.real = true;
    else {
      const d = demo.find((c) => c.billId === b.id);
      if (d?.status === "filed") r = "on_time";
      else if (d?.status === "not_filed") r = "missing";
      if (r) cur.demo = true;
    }
    if (r) cur.recs.push(r);
    by.set(g, cur);
  }
  return new Map([...by].map(([gstin, v]) => [gstin, { gstin, name: v.name, ...trustScore(v.recs), source: v.demo ? "demo" : v.real ? "gstr2b" : "none" }]));
}
