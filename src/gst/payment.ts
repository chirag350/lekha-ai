/**
 * Rule 37 (with s.16(2) second proviso): a buyer who has not paid the supplier within 180 days of the invoice date
 * must add back the credit, in proportion to the unpaid amount, with interest (s.50). It can be re-claimed on payment.
 */
import { addDays, daysBetween } from "./period";
import { interest18 } from "./penalty";

export const RULE37_DAYS = 180;
/** Days from invoice date at which we warn the owner, most urgent last. */
export const RULE37_ALERT_DAYS = [150, 170, 178] as const;
export type Rule37Alert = (typeof RULE37_ALERT_DAYS)[number] | "overdue" | null;

export const paymentDeadline = (invoiceDate: string) => addDays(invoiceDate, RULE37_DAYS);

/** Credit to add back for an unpaid (or part-paid) bill: credit × unpaid ÷ bill total. */
export function rule37Reversal(o: { creditPaise: number; totalPaise: number; paidPaise: number }): number {
  if (o.totalPaise <= 0) return 0;
  const unpaid = Math.max(0, o.totalPaise - o.paidPaise);
  return Math.round((o.creditPaise * unpaid) / o.totalPaise);
}

/** The most urgent alert that applies today, or null if paid in full or still early. */
export function rule37Alert(daysElapsed: number, fullyPaid: boolean): Rule37Alert {
  if (fullyPaid) return null;
  if (daysElapsed > RULE37_DAYS) return "overdue";
  let hit: Rule37Alert = null;
  for (const d of RULE37_ALERT_DAYS) if (daysElapsed >= d) hit = d;
  return hit;
}

export function rule37Status(o: {
  invoiceDate: string; today: string; totalPaise: number; paidPaise: number; creditPaise: number;
  /** Date the credit was used to pay tax; interest under s.50(3) runs only from then. */
  creditUsedOn?: string | null;
}) {
  const daysElapsed = daysBetween(o.invoiceDate, o.today);
  const deadline = paymentDeadline(o.invoiceDate);
  const fullyPaid = o.paidPaise >= o.totalPaise;
  const alert = rule37Alert(daysElapsed, fullyPaid);
  const reversalPaise = fullyPaid ? 0 : rule37Reversal(o);
  const interestPaise = alert === "overdue" && o.creditUsedOn ? interest18(reversalPaise, o.creditUsedOn, o.today) : 0;
  return { daysElapsed, deadline, daysLeft: daysBetween(o.today, deadline), alert, reversalPaise, interestPaise };
}
