import type { BillIssue, BillItem } from "@/db/schema";
import { checkGstin } from "./gstin";
import { creditDeadline } from "./period";

export type BillFacts = {
  kind: "purchase" | "sale" | null;
  businessGstin: string | null;
  partyGstin: string | null;
  buyerGstinOnBill?: string | null; // for purchase bills: the GSTIN printed as buyer
  invoiceNo: string | null;
  invoiceDate: string | null;
  placeOfSupply: string | null; // state code
  items: BillItem[];
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  cessPaise: number;
  totalPaise: number;
};

const GST2_START = "2025-09-22";
const RATES_OLD = [0, 0.1, 0.25, 1.5, 3, 5, 6, 7.5, 12, 18, 28];
const RATES_NEW = [0, 0.1, 0.25, 1.5, 3, 5, 18, 40];
const TOL = 100; // ₹1 rounding tolerance

export function allowedRates(invoiceDate: string | null): number[] {
  return invoiceDate && invoiceDate < GST2_START ? RATES_OLD : RATES_NEW;
}

/** Fields we must have before a bill can be confirmed. Never guessed. */
export function missingFields(f: BillFacts): string[] {
  const m: string[] = [];
  if (!f.kind) m.push("kind");
  if (!f.invoiceDate) m.push("invoiceDate");
  if (!f.invoiceNo) m.push("invoiceNo");
  if (!f.totalPaise) m.push("total");
  if (f.kind === "purchase" && !f.partyGstin) m.push("partyGstin");
  return m;
}

export function checkBill(f: BillFacts, ctx: { today: string; duplicateOf?: string | null }): BillIssue[] {
  const issues: BillIssue[] = [];
  const tax = f.cgstPaise + f.sgstPaise + f.igstPaise;

  if (f.partyGstin) {
    const g = checkGstin(f.partyGstin);
    if (!g.ok) issues.push({ code: "gstin_invalid", field: "partyGstin", severity: "warn" });
  }
  if (f.kind === "purchase" && f.businessGstin && f.buyerGstinOnBill) {
    const b = checkGstin(f.buyerGstinOnBill);
    if (b.ok && b.gstin !== f.businessGstin) issues.push({ code: "not_your_gstin", field: "buyerGstin", severity: "warn" });
  }

  if (f.items.length) {
    const itemsTaxable = f.items.reduce((a, i) => a + i.taxablePaise, 0);
    if (Math.abs(itemsTaxable - f.taxablePaise) > TOL)
      issues.push({ code: "items_mismatch", severity: "warn", params: { items: itemsTaxable, taxable: f.taxablePaise } });
    const expected = f.items.reduce((a, i) => a + (i.ratePct != null ? Math.round((i.taxablePaise * i.ratePct) / 100) : 0), 0);
    if (f.items.every((i) => i.ratePct != null) && Math.abs(expected - tax) > TOL * Math.max(1, f.items.length))
      issues.push({ code: "tax_mismatch", severity: "warn", params: { expected, found: tax } });
    const ok = allowedRates(f.invoiceDate);
    for (const i of f.items)
      if (i.ratePct != null && !ok.includes(i.ratePct))
        issues.push({ code: "unusual_rate", severity: "warn", params: { rate: i.ratePct } });
  }

  if (f.totalPaise && Math.abs(f.taxablePaise + tax + f.cessPaise - f.totalPaise) > TOL)
    issues.push({ code: "total_mismatch", severity: "warn", params: { sum: f.taxablePaise + tax + f.cessPaise, total: f.totalPaise } });

  // Same-state supply must use CGST+SGST; other-state must use IGST.
  const supplierState = f.kind === "purchase" ? f.partyGstin?.slice(0, 2) : f.businessGstin?.slice(0, 2);
  const pos = f.placeOfSupply ?? (f.kind === "purchase" ? f.businessGstin?.slice(0, 2) : f.partyGstin?.slice(0, 2));
  if (supplierState && pos && tax > 0) {
    const intra = supplierState === pos;
    if (intra && f.igstPaise > 0) issues.push({ code: "wrong_tax_type", severity: "warn", params: { expected: "CGST+SGST" } });
    if (!intra && f.cgstPaise + f.sgstPaise > 0) issues.push({ code: "wrong_tax_type", severity: "warn", params: { expected: "IGST" } });
  }
  if (f.cgstPaise !== f.sgstPaise && Math.abs(f.cgstPaise - f.sgstPaise) > TOL)
    issues.push({ code: "cgst_sgst_unequal", severity: "warn" });

  if (f.invoiceDate) {
    if (f.invoiceDate > ctx.today) issues.push({ code: "future_date", field: "invoiceDate", severity: "warn" });
    if (f.kind === "purchase" && ctx.today > creditDeadline(f.invoiceDate))
      issues.push({ code: "credit_time_over", severity: "warn", params: { deadline: creditDeadline(f.invoiceDate) } });
  }
  if (ctx.duplicateOf) issues.push({ code: "duplicate", severity: "block", params: { of: ctx.duplicateOf } });
  return issues;
}
