/**
 * Vendor Trust Score — strictly from recorded evidence (ADR 0001): a supplier's invoices to this business, checked
 * against uploaded GSTR-2B data (or clearly labelled demo data). Never guessed; a person's "filed" mark is not
 * filing-timeliness evidence and is not counted. Too little evidence → INSUFFICIENT_DATA.
 */
export type FilingRecord = "on_time" | "late" | "missing";
export type TrustLevel = "GREEN" | "AMBER" | "RED" | "INSUFFICIENT_DATA";
export const MIN_RECORDS = 3;

/**
 * Classifies one invoice from the uploads we hold:
 * - on_time: it is in the GSTR-2B of its own period
 * - late:    it first appears in a later period's GSTR-2B
 * - missing: GSTR-2B for its period AND the next one were uploaded, and it is in neither
 * - null:    not enough uploads to say (not counted)
 */
export function classifyInvoice(o: { period: string; seenIn: string[]; uploaded: string[]; nextPeriod: string }): FilingRecord | null {
  if (o.seenIn.includes(o.period)) return "on_time";
  if (o.seenIn.some((p) => p > o.period)) return "late";
  if (o.uploaded.includes(o.period) && o.uploaded.includes(o.nextPeriod)) return "missing";
  return null;
}

export function trustScore(records: FilingRecord[]): { level: TrustLevel; onTime: number; late: number; missing: number; total: number } {
  const onTime = records.filter((r) => r === "on_time").length, late = records.filter((r) => r === "late").length;
  const missing = records.filter((r) => r === "missing").length, total = records.length;
  if (total < MIN_RECORDS) return { level: "INSUFFICIENT_DATA", onTime, late, missing, total };
  const rate = onTime / total;
  const level: TrustLevel = missing >= 2 || rate < 0.6 ? "RED" : rate >= 0.9 && missing === 0 ? "GREEN" : "AMBER";
  return { level, onTime, late, missing, total };
}
