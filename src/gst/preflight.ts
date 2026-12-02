/**
 * Checks before a return is approved: Sales register ↔ GSTR-1 ↔ draft GSTR-3B, tax type by place of supply,
 * HSN on B2B lines, and reverse-charge bills that never fill in on their own.
 */
import { gstr1Heads, type ReturnBill, type Heads, type buildGstr1 } from "./returns";

/** GSTN advisory (7 Jun 2025): from the July 2025 period, GSTR-3B sales tax auto-filled from GSTR-1/1A can't be edited. */
export const HARD_LOCK_FROM = "2025-07";
export const liabilityLocked = (period: string) => period >= HARD_LOCK_FROM;

/**
 * How to correct sales tax figures for a period:
 * - before GSTR-1 is filed: edit GSTR-1
 * - after GSTR-1, before GSTR-3B (from July 2025): file GSTR-1A
 * - after GSTR-3B: amend in a later GSTR-1
 * Before the lock, GSTR-3B itself could still be edited.
 */
export function salesFixRoute(o: { period: string; gstr1Filed: boolean; gstr3bFiled: boolean }):
  "edit_gstr1" | "gstr1a" | "edit_gstr3b" | "amend_next_gstr1" {
  if (!o.gstr1Filed) return "edit_gstr1";
  if (o.gstr3bFiled) return "amend_next_gstr1";
  return liabilityLocked(o.period) ? "gstr1a" : "edit_gstr3b";
}

export type PreflightIssue = { code: string; billIds: string[]; params?: Record<string, string | number> };

const heads = (xs: Heads[]): Heads => xs.reduce((a, x) => ({ igst: a.igst + x.igst, cgst: a.cgst + x.cgst, sgst: a.sgst + x.sgst, cess: a.cess + x.cess }),
  { igst: 0, cgst: 0, sgst: 0, cess: 0 });
const sameHeads = (a: Heads, b: Heads) => a.igst === b.igst && a.cgst === b.cgst && a.sgst === b.sgst && a.cess === b.cess;
const total = (h: Heads) => h.igst + h.cgst + h.sgst + h.cess;

/** Services usually taxed under reverse charge (Notification 13/2017-CT(Rate)). Only a prompt; a person confirms. */
const RCM_WORDS = /\b(gta|goods transport|transport(er)? (charges|freight)|freight|lorry hire|truck hire|advocate|legal (fees|services)|security services|sponsorship)\b/i;
export function rcmCandidates(purchases: ReturnBill[]): string[] {
  return purchases.filter((b) => b.items.some((i) => RCM_WORDS.test(i.description)) || RCM_WORDS.test(b.partyName ?? "")).map((b) => b.id);
}

export function preflight(o: {
  businessStateCode: string | null;
  sales: ReturnBill[];
  purchases: ReturnBill[];
  gstr1: ReturnType<typeof buildGstr1>;
  gstr3bOutward: Heads;
  /** Bills the owner already confirmed as reverse charge or as not reverse charge. */
  rcmAnswered?: string[];
}): { ok: boolean; issues: PreflightIssue[] } {
  const issues: PreflightIssue[] = [];
  const sales = o.sales.filter((b) => b.docType !== "DELIVERY_CHALLAN");
  const reg = heads(sales.map((b) => { const s = b.docType === "CREDIT_NOTE" ? -1 : 1;
    return { igst: s * b.igstPaise, cgst: s * b.cgstPaise, sgst: s * b.sgstPaise, cess: s * b.cessPaise }; }));
  const g1 = gstr1Heads(o.gstr1);
  if (!sameHeads(reg, g1)) issues.push({ code: "register_vs_gstr1", billIds: [], params: { register: total(reg), gstr1: total(g1) } });
  if (!sameHeads(g1, o.gstr3bOutward)) issues.push({ code: "gstr1_vs_gstr3b", billIds: [], params: { gstr1: total(g1), gstr3b: total(o.gstr3bOutward) } });

  for (const b of sales) {
    const tax = b.igstPaise + b.cgstPaise + b.sgstPaise;
    const pos = b.placeOfSupply ?? b.partyGstin?.slice(0, 2) ?? o.businessStateCode;
    if (!tax || !pos || !o.businessStateCode) continue;
    const intra = pos === o.businessStateCode;
    if (intra && b.igstPaise > 0) issues.push({ code: "pos_split", billIds: [b.id], params: { expected: "CGST+SGST" } });
    if (!intra && b.cgstPaise + b.sgstPaise > 0) issues.push({ code: "pos_split", billIds: [b.id], params: { expected: "IGST" } });
  }

  const noHsn = sales.filter((b) => b.docType !== "CREDIT_NOTE" && b.docType !== "DEBIT_NOTE" && b.partyGstin && b.items.some((i) => !i.hsn || i.hsn.replace(/\D/g, "").length < 4)).map((b) => b.id);
  if (noHsn.length) issues.push({ code: "b2b_hsn_missing", billIds: noHsn });

  const answered = new Set(o.rcmAnswered ?? []);
  const rcm = rcmCandidates(o.purchases.filter((b) => b.reverseCharge == null)).filter((id) => !answered.has(id));
  if (rcm.length) issues.push({ code: "rcm_check", billIds: rcm });

  return { ok: issues.length === 0, issues };
}
