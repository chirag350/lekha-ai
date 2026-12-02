/**
 * Penalties and interest. All amounts in paise. Pure arithmetic only; the AI never computes these.
 */
import { daysBetween } from "./period";

/** CBIC Circular 64/38/2018-GST: minor clerical slip on the e-way bill → ₹500 CGST + ₹500 SGST (s.125). */
export const CLERICAL_PENALTY_PAISE = 1_000_00;
const EXEMPT_CAP_PAISE = 25_000_00;

/**
 * CGST s.129(1) (as amended w.e.f. 1 Jan 2022) — goods held in transit without a valid e-way bill.
 * - Owner comes forward: 200% of tax payable (exempt goods: 2% of value or ₹25,000, whichever is less).
 * - Owner does not come forward: the higher of 50% of goods value or 200% of tax payable
 *   (exempt goods: 5% of value or ₹25,000, whichever is less).
 */
export function section129(o: { taxPaise: number; valuePaise: number; exempt?: boolean }) {
  if (o.exempt) {
    return {
      ownerComesForward: Math.min(Math.round(o.valuePaise * 0.02), EXEMPT_CAP_PAISE),
      ownerAbsent: Math.min(Math.round(o.valuePaise * 0.05), EXEMPT_CAP_PAISE),
      clericalOnly: CLERICAL_PENALTY_PAISE,
    };
  }
  const twiceTax = o.taxPaise * 2;
  return {
    ownerComesForward: twiceTax,
    ownerAbsent: Math.max(Math.round(o.valuePaise / 2), twiceTax),
    clericalOnly: CLERICAL_PENALTY_PAISE,
  };
}

/**
 * Simple interest at 18% a year for whole days between two YYYY-MM-DD dates (CGST s.50(1) late tax;
 * s.50(3) wrongly availed AND utilised credit). Zero if `to` is not after `from`.
 */
export function interest18(principalPaise: number, from: string, to: string): number {
  const days = daysBetween(from, to);
  if (days <= 0 || principalPaise <= 0) return 0;
  return Math.round((principalPaise * 18 * days) / (100 * 365));
}
