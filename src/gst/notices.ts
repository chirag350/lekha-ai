/**
 * Mismatch and scrutiny notices: reply clocks and the split between lawful explanations and real excess.
 * All arithmetic here; the Notice Triage agent only writes the words.
 */
import { addDays, daysBetween, endOfDayIST, todayIST } from "./period";

export type NoticeType = "DRC-01B" | "DRC-01C" | "ASMT-10";

export const NOTICE_RULES: Record<NoticeType, {
  replyDays: number; rule: string; replyForm: string; mismatch: string; blocksGstr1: string | null;
}> = {
  "DRC-01B": { replyDays: 7, rule: "CGST Rules, Rule 88C", replyForm: "DRC-01B Part B", mismatch: "Sales tax in GSTR-1 is more than in GSTR-3B",
    blocksGstr1: "CGST Rules, Rule 59(6)(e)" },
  "DRC-01C": { replyDays: 7, rule: "CGST Rules, Rule 88D", replyForm: "DRC-01C Part B", mismatch: "Credit claimed in GSTR-3B is more than in GSTR-2B",
    blocksGstr1: "CGST Rules, Rule 59(6)(f)" },
  "ASMT-10": { replyDays: 30, rule: "CGST Act s.61; CGST Rules, Rule 99", replyForm: "ASMT-11", mismatch: "Officer found discrepancies in returns",
    blocksGstr1: null },
};

export const replyDueOn = (type: NoticeType, issuedOn: string) => addDays(issuedOn, NOTICE_RULES[type].replyDays);

/** Countdown for the reply. After a missed DRC-01B/C deadline, the next GSTR-1/IFF is blocked (Rule 59(6)). */
export function noticeClock(type: NoticeType, issuedOn: string, now: Date) {
  const dueOn = replyDueOn(type, issuedOn);
  const msLeft = endOfDayIST(dueOn).getTime() - now.getTime();
  const overdue = msLeft < 0;
  return {
    dueOn, msLeft, overdue,
    /** Calendar days from today (India time) to the due date; 0 on the due day itself. */
    daysLeft: overdue ? 0 : daysBetween(todayIST(now), dueOn),
    gstr1Blocked: overdue && NOTICE_RULES[type].blocksGstr1 !== null,
  };
}

/** DRC-01B: GSTR-1 liability minus GSTR-3B liability. DRC-01C: GSTR-3B credit minus GSTR-2B credit. Never negative. */
export const outwardGap = (o: { gstr1TaxPaise: number; gstr3bTaxPaise: number }) => Math.max(0, o.gstr1TaxPaise - o.gstr3bTaxPaise);
export const creditGap = (o: { gstr3bCreditPaise: number; gstr2bCreditPaise: number }) => Math.max(0, o.gstr3bCreditPaise - o.gstr2bCreditPaise);

/**
 * Lawful reasons a gap can exist:
 * - rcm: tax paid under reverse charge (never in GSTR-2B)
 * - imports: IGST on imports not yet shown in GSTR-2B
 * - rule37_reclaim: credit re-claimed under Rule 37/37A after paying the supplier / supplier filing
 * - timing: the same bill reported in a different month in the two returns
 * - other: any other reason with a written note
 */
export type ExplanationKind = "rcm" | "imports" | "rule37_reclaim" | "timing" | "other";
export type Explanation = { kind: ExplanationKind; amountPaise: number; billIds: string[]; note?: string };

/**
 * Splits the notice amount into explained parts and the rest, which should be paid with DRC-03.
 * Explanations are applied in the order given and capped so they never exceed the gap.
 */
export function reconcileNotice(o: { gapPaise: number; explanations: Explanation[] }) {
  let left = Math.max(0, o.gapPaise);
  const lines = o.explanations.map((e) => {
    const used = Math.min(Math.max(0, e.amountPaise), left);
    left -= used;
    return { ...e, usedPaise: used };
  });
  const explainedPaise = lines.reduce((a, l) => a + l.usedPaise, 0);
  const offered = o.explanations.reduce((a, e) => a + Math.max(0, e.amountPaise), 0);
  return { gapPaise: Math.max(0, o.gapPaise), explainedPaise, payViaDrc03Paise: left, overExplainedPaise: offered - explainedPaise, lines };
}
