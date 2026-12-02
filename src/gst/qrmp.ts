/**
 * Filing frequency: monthly or QRMP (Quarterly Return, Monthly Payment; turnover up to ₹5 crore).
 * Sources: CGST Rules 59(1)–(2) (GSTR-1 / IFF), 61 (GSTR-3B), Notification 85/2020-CT (QRMP), 84/2020-CT (eligibility),
 * 82/2020-CT (GSTR-3B 22nd/24th by State), Rule 61A, PMT-06 by the 25th (Notification 85/2020-CT); GSTN IMS advisories
 * (quarterly GSTR-2B for QRMP filers).
 */
import { nextPeriod } from "./period";

export type FilingFrequency = "MONTHLY" | "QRMP";

/** QRMP GSTR-3B is due on the 22nd in these States/UTs and on the 24th everywhere else (Notification 82/2020-CT). */
// Chhattisgarh, MP, Gujarat, Daman & Diu, DNH, Maharashtra, Karnataka, Goa, Lakshadweep, Kerala, TN, Puducherry, A&N, Telangana, AP.
const DUE_22 = new Set(["22", "23", "24", "25", "26", "27", "29", "30", "31", "32", "33", "34", "35", "36", "37"]);

/** Quarter-end month for a YYYY-MM period (Apr–Jun → Jun, Jul–Sep → Sep, Oct–Dec → Dec, Jan–Mar → Mar). */
export function quarterEnd(period: string): string {
  const [y, m] = period.split("-").map(Number);
  const end = Math.ceil(m / 3) * 3;
  return `${y}-${String(end).padStart(2, "0")}`;
}

/** The three months of the quarter that contains `period`. */
export function quarterMonths(period: string): string[] {
  const [y, end] = quarterEnd(period).split("-").map(Number);
  return [end - 2, end - 1, end].map((m) => `${y}-${String(m).padStart(2, "0")}`);
}

/** "Q3 2026-27" style label (Indian financial year: Q1 = Apr–Jun). */
export function quarterLabel(period: string): string {
  const [y, m] = quarterEnd(period).split("-").map(Number);
  const fyStart = m <= 3 ? y - 1 : y;
  const q = m <= 3 ? 4 : m / 3 - 1;
  return `Q${q} ${fyStart}-${String((fyStart + 1) % 100).padStart(2, "0")}`;
}

export const isQuarterEnd = (period: string) => quarterEnd(period) === period;

/** The return a period belongs to: the month itself (monthly) or its quarter-end month (QRMP). */
export const returnPeriod = (period: string, freq: FilingFrequency) => (freq === "QRMP" ? quarterEnd(period) : period);
/** The months that period's return covers. */
export const returnMonths = (period: string, freq: FilingFrequency) => (freq === "QRMP" ? quarterMonths(period) : [period]);

/** GSTR-2B (and IMS deemed acceptance) date: 14th of the next month (monthly) or of the month after the quarter (QRMP). */
export const gstr2bDateFor = (period: string, freq: FilingFrequency) => `${nextPeriod(returnPeriod(period, freq))}-14`;

export type DueDate = { kind: "GSTR1" | "IFF" | "GSTR3B" | "PMT06"; due: string; optional?: boolean };

/** Every due date that falls because of `period` for this filer. */
export function dueDatesFor(period: string, freq: FilingFrequency, stateCode: string | null): DueDate[] {
  const next = nextPeriod(period);
  if (freq === "MONTHLY") return [{ kind: "GSTR1", due: `${next}-11` }, { kind: "GSTR3B", due: `${next}-20` }];
  if (!isQuarterEnd(period)) {
    // Months 1 and 2 of the quarter: optional IFF for B2B invoices, and tax paid by PMT-06.
    return [{ kind: "IFF", due: `${next}-13`, optional: true }, { kind: "PMT06", due: `${next}-25` }];
  }
  const day = stateCode && DUE_22.has(stateCode) ? 22 : 24;
  return [{ kind: "GSTR1", due: `${next}-13` }, { kind: "GSTR3B", due: `${next}-${day}` }];
}

/** The GSTR-3B due date for the return that covers `period`. */
export function returnDue(period: string, freq: FilingFrequency, stateCode: string | null): string {
  return dueDatesFor(returnPeriod(period, freq), freq, stateCode).find((d) => d.kind === "GSTR3B")!.due;
}
