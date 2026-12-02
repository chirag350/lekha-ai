/** Period is "YYYY-MM". */
export const periodOf = (isoDate: string) => isoDate.slice(0, 7);

export function currentPeriod(now = new Date()): string {
  const ist = new Date(now.getTime() + 5.5 * 3600_000);
  return ist.toISOString().slice(0, 7);
}

export function previousPeriod(p: string): string {
  const [y, m] = p.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

export function nextPeriod(p: string): string {
  const [y, m] = p.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}

const IST_MS = 5.5 * 3600_000;
/** Today's date in India as YYYY-MM-DD. */
export const todayIST = (now = new Date()) => new Date(now.getTime() + IST_MS).toISOString().slice(0, 10);

/** Adds whole calendar days to a YYYY-MM-DD date. */
export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Whole calendar days from one YYYY-MM-DD date to another (negative if `to` is earlier). */
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/** The instant 23:59:59 IST on a YYYY-MM-DD date. */
export function endOfDayIST(iso: string): Date {
  return new Date(Date.parse(`${iso}T23:59:59Z`) - IST_MS);
}

/** Last date to claim tax credit for a bill: 30 November after the end of its financial year (CGST s.16(4)). */
export function creditDeadline(invoiceDate: string): string {
  const [y, m] = invoiceDate.split("-").map(Number);
  const fyEndYear = m >= 4 ? y + 1 : y;
  return `${fyEndYear}-11-30`;
}

/**
 * CGST s.16(4): credit must be claimed by 30 November after the end of the financial year,
 * or the date the annual return for that year is filed, whichever is earlier.
 * "soon" when the deadline is `warnDays` or fewer days away.
 */
export function creditDeadlineStatus(
  invoiceDate: string, today: string, opts: { annualReturnFiledOn?: string | null; warnDays?: number } = {},
): { deadline: string; daysLeft: number; level: "ok" | "soon" | "over" } {
  const nov30 = creditDeadline(invoiceDate);
  const filed = opts.annualReturnFiledOn;
  const deadline = filed && filed < nov30 ? filed : nov30;
  const daysLeft = daysBetween(today, deadline);
  const level = daysLeft < 0 ? "over" : daysLeft <= (opts.warnDays ?? 45) ? "soon" : "ok";
  return { deadline, daysLeft, level };
}

/** GSTR-3B for a month is due on the 20th of the next month (monthly filers). */
export function returnDueDate(p: string): string {
  const [y, m] = p.split("-").map(Number);
  const ny = m === 12 ? y + 1 : y;
  const nm = m === 12 ? 1 : m + 1;
  return `${ny}-${String(nm).padStart(2, "0")}-20`;
}
