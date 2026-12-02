/**
 * Invoice Management System (IMS) — the Owner's accept / reject / pending choice on each supplier record.
 * Sources: GSTN IMS advisories (from 1 Oct 2024); for credit notes, see IMS_CREDIT_NOTE_SOURCES.
 */
import { addDays } from "./period";
import { gstr2bDateFor, returnPeriod, type FilingFrequency } from "./qrmp";

/** Legal basis for the credit-note rules below (one-period Pending limit, reversal declaration, effect of rejection). */
export const IMS_CREDIT_NOTE_SOURCES = [
  "CGST Act 2017, Section 34(2) proviso (commenced by Notification No. 16/2025-Central Tax dated 17 Sep 2025, w.e.f. 1 Oct 2025)",
  "GSTN Advisory dated 17 Oct 2025: Pending option for credit notes and declaration of ITC reversal amount in IMS",
] as const;

export type ImsStatus = "PENDING_ACTION" | "ACCEPTED" | "REJECTED" | "PENDING" | "DEEMED_ACCEPTED";
export type ImsAction = "accept" | "reject" | "pending";
export type ImsDocType = "invoice" | "credit_note";

/** Credit notes may be kept Pending for one tax period only, from the October 2025 tax period (IMS_CREDIT_NOTE_SOURCES). */
export const CN_PENDING_LIMIT_FROM = "2025-10";

/** GSTR-2B (and IMS deemed acceptance) is made on the 14th after the tax period: the month, or the quarter for QRMP. */
export function gstr2bDate(period: string, freq: FilingFrequency = "MONTHLY"): string {
  return gstr2bDateFor(period, freq);
}
/** The next tax period after the one containing `period` (a month, or the next quarter-end month for QRMP). */
const nextTaxPeriod = (period: string, freq: FilingFrequency) => {
  const p = returnPeriod(period, freq);
  const [y, m] = p.split("-").map(Number);
  const step = freq === "QRMP" ? 3 : 1;
  const mm = m + step;
  return mm > 12 ? `${y + 1}-${String(mm - 12).padStart(2, "0")}` : `${y}-${String(mm).padStart(2, "0")}`;
};

/** True in the few days before the 14th, while untouched records can still be acted on. */
export function deemedWarningDue(period: string, today: string, warnDays = 3, freq: FilingFrequency = "MONTHLY"): boolean {
  const d = gstr2bDate(period, freq);
  return today >= addDays(d, -warnDays) && today < d;
}

/** Last date a credit note of `period` may stay Pending: just before the NEXT tax period's GSTR-2B (one month, or one quarter for QRMP). */
export function creditNotePendingLapsesOn(period: string, freq: FilingFrequency = "MONTHLY"): string | null {
  return period >= CN_PENDING_LIMIT_FROM ? gstr2bDate(nextTaxPeriod(period, freq), freq) : null;
}

/** What the record counts as today, after the portal's automatic rules. */
export function effectiveImsStatus(o: { status: ImsStatus; docType: ImsDocType; period: string; today: string; freq?: FilingFrequency }): ImsStatus {
  const freq = o.freq ?? "MONTHLY";
  if (o.status === "PENDING_ACTION" && o.today >= gstr2bDate(o.period, freq)) return "DEEMED_ACCEPTED";
  if (o.status === "PENDING" && o.docType === "credit_note") {
    const lapse = creditNotePendingLapsesOn(o.period, freq);
    if (lapse && o.today >= lapse) return "DEEMED_ACCEPTED";
  }
  return o.status;
}

/** When accepting a credit note, the Owner must say how much credit they reverse. */
export type ReversalDeclaration = { kind: "FULL" } | { kind: "PARTIAL"; amountPaise: number } | { kind: "NO_REVERSAL" };

/**
 * Reversal amount for an accepted credit note. Credit can be reduced only to the extent it was claimed,
 * so PARTIAL must be more than zero and less than the credit note's tax.
 */
export function reversalAmount(decl: ReversalDeclaration, creditNoteTaxPaise: number): { ok: true; paise: number } | { ok: false; reason: "partial_out_of_range" } {
  if (decl.kind === "FULL") return { ok: true, paise: creditNoteTaxPaise };
  if (decl.kind === "NO_REVERSAL") return { ok: true, paise: 0 };
  if (!Number.isInteger(decl.amountPaise) || decl.amountPaise <= 0 || decl.amountPaise >= creditNoteTaxPaise)
    return { ok: false, reason: "partial_out_of_range" };
  return { ok: true, paise: decl.amountPaise };
}

export type ImsActionResult =
  | { ok: true; status: ImsStatus; recompute2b: boolean; notifyAccountant: boolean; reversalPaise: number }
  | { ok: false; reason: "return_filed" | "pending_not_allowed" | "needs_reversal_declaration" | "partial_out_of_range" };

/**
 * Applies a person's IMS choice. Rules:
 * - Nothing can change once that period's GSTR-3B is filed.
 * - A credit note can't be put (back) on Pending once its one-period limit has lapsed.
 * - Accepting a credit note needs a reversal declaration.
 * - Any change on or after the 14th means GSTR-2B must be recomputed before GSTR-3B.
 * - Rejecting a credit note keeps the supplier's tax liability higher, so the accountant is told.
 */
export function applyImsAction(o: {
  action: ImsAction; docType: ImsDocType; period: string; today: string; gstr3bFiled: boolean;
  creditNoteTaxPaise?: number; reversal?: ReversalDeclaration; freq?: FilingFrequency;
}): ImsActionResult {
  if (o.gstr3bFiled) return { ok: false, reason: "return_filed" };
  const freq = o.freq ?? "MONTHLY";
  const recompute2b = o.today >= gstr2bDate(o.period, freq);
  if (o.action === "pending") {
    const lapse = o.docType === "credit_note" ? creditNotePendingLapsesOn(o.period, freq) : null;
    if (lapse && o.today >= lapse) return { ok: false, reason: "pending_not_allowed" };
    return { ok: true, status: "PENDING", recompute2b, notifyAccountant: false, reversalPaise: 0 };
  }
  if (o.action === "reject") {
    return { ok: true, status: "REJECTED", recompute2b, notifyAccountant: o.docType === "credit_note", reversalPaise: 0 };
  }
  if (o.docType === "credit_note") {
    if (!o.reversal) return { ok: false, reason: "needs_reversal_declaration" };
    const r = reversalAmount(o.reversal, o.creditNoteTaxPaise ?? 0);
    if (!r.ok) return r;
    return { ok: true, status: "ACCEPTED", recompute2b, notifyAccountant: false, reversalPaise: r.paise };
  }
  return { ok: true, status: "ACCEPTED", recompute2b, notifyAccountant: false, reversalPaise: 0 };
}
