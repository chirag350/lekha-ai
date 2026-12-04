/**
 * Notice Triage (7th agent): DRC-01B, DRC-01C and ASMT-10.
 * Code works out the gap, the lawful explanations found in the business's own books, the DRC-03 amount and the
 * reply clock. The agent only writes the words. Nothing is sent until the accountant signs off in /ca.
 */
import { stage } from "@/lib/progress";
import { and, eq, inArray } from "drizzle-orm";
import { db, t } from "@/db";
import type { NoticeStatus } from "@/db/schema";
import type { Vision } from "@/agents/vision";
import { runAgent } from "@/agents/run";
import { findRules } from "@/agents/rag";
import { NOTICE_RULES, noticeClock, reconcileNotice, type Explanation, type NoticeType } from "@/gst/notices";
import { toPaise } from "@/gst/money";
import { todayIST } from "@/gst/period";
import { env } from "@/lib/env";
import { portal, SIM_BADGE } from "@/portal";
import { audit, type Ctx } from "../ctx";
import { money, dmy, monthName, tr } from "../i18n";
import { notify } from "../deliver";

export const TRIAGED: string[] = ["DRC-01B", "DRC-01C", "ASMT-10"];
export type Notice = typeof t.notices.$inferSelect;
const taxOf = (b: { cgstPaise: number; sgstPaise: number; igstPaise: number; cessPaise: number }) => b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise;
const normInv = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/^0+/, "");

/**
 * Lawful explanations that exist in this business's own records for the period. Nothing is assumed:
 * - rcm: purchases the owner confirmed as reverse charge (never in GSTR-2B)
 * - timing: purchase bills of this period that GSTR-2B shows in a different period (same supplier + invoice no.)
 * - rule37_reclaim: credit re-taken after paying a supplier whose bill had passed 180 days
 */
export async function findExplanations(businessId: string, type: NoticeType, period: string | null): Promise<Explanation[]> {
  if (!period || type === "DRC-01B") return [];
  const bills = await db.query.bills.findMany({ where: and(eq(t.bills.businessId, businessId), eq(t.bills.period, period),
    eq(t.bills.status, "confirmed"), eq(t.bills.kind, "purchase"), inArray(t.bills.docType, ["PURCHASE", "DEBIT_NOTE"])) });
  const out: Explanation[] = [];
  const rcm = bills.filter((b) => b.reverseCharge);
  if (rcm.length) out.push({ kind: "rcm", amountPaise: rcm.reduce((a, b) => a + taxOf(b), 0), billIds: rcm.map((b) => b.id) });
  const gstins = [...new Set(bills.map((b) => b.partyGstin).filter(Boolean))] as string[];
  if (gstins.length) {
    const entries = await db.query.gstr2bEntries.findMany({ where: and(eq(t.gstr2bEntries.businessId, businessId), inArray(t.gstr2bEntries.supplierGstin, gstins)) });
    const other = bills.filter((b) => !b.reverseCharge && b.invoiceNo &&
      entries.some((e) => e.supplierGstin === b.partyGstin && normInv(e.invoiceNo) === normInv(b.invoiceNo!) && e.period !== period));
    if (other.length) out.push({ kind: "timing", amountPaise: other.reduce((a, b) => a + taxOf(b), 0), billIds: other.map((b) => b.id) });
  }
  const reclaimed = bills.filter((b) => b.paymentStatus === "PAID" && b.paymentAlertStage === "overdue");
  if (reclaimed.length) out.push({ kind: "rule37_reclaim", amountPaise: reclaimed.reduce((a, b) => a + taxOf(b), 0), billIds: reclaimed.map((b) => b.id) });
  return out;
}

async function accountantsOf(businessId: string) {
  return db.select({ u: t.users }).from(t.accountantLinks).innerJoin(t.users, eq(t.users.id, t.accountantLinks.accountantId))
    .where(eq(t.accountantLinks.businessId, businessId)).then((r) => r.map((x) => x.u));
}

export async function triageNotice(ctx: Ctx, v: Vision, filePath: string | null) {
  stage("notice");
  const biz = ctx.business!;
  const n = v.notice!;
  const type = n.type as NoticeType;
  const issuedOn = n.issued_on && /^\d{4}-\d{2}-\d{2}$/.test(n.issued_on) ? n.issued_on : todayIST();
  const period = n.period && /^\d{4}-\d{2}$/.test(n.period) ? n.period : null;
  const gapPaise = toPaise(n.amount);
  const explanations = await findExplanations(biz.id, type, period);
  const rec = reconcileNotice({ gapPaise, explanations });
  const clock = noticeClock(type, issuedOn, new Date());
  const rule = NOTICE_RULES[type];

  const billNos = rec.lines.length ? await db.query.bills.findMany({ where: inArray(t.bills.id, rec.lines.flatMap((l) => l.billIds)), columns: { id: true, invoiceNo: true } }) : [];
  const nos = (ids: string[]) => ids.map((id) => billNos.find((b) => b.id === id)?.invoiceNo ?? "?").join(", ");
  const rules = await findRules(`${type} ${rule.rule} ${rule.mismatch}`, 4);
  let ownerMessage = "", replyDraft = "";
  try {
    const out = await runAgent("noticeTriage", {
      lang: ctx.lang, business: biz.name, gstin: biz.gstin, notice_type: type, ref_no: n.ref_no, period: period ? monthName(period, "en") : null,
      issued_on: dmy(issuedOn), reply_by: dmy(clock.dueOn), days_left: clock.daysLeft, reply_form: rule.replyForm,
      gstr1_blocked_if_missed: rule.blocksGstr1, notice_amount: money(rec.gapPaise, "en"),
      explanations: rec.lines.filter((l) => l.usedPaise > 0).map((l) => ({ reason: l.kind, amount: money(l.usedPaise, "en"), bills: nos(l.billIds) })),
      pay_with_drc03: money(rec.payViaDrc03Paise, "en"),
      rules: rules.map((r) => ({ code: r.code, title: r.title, text: r.body, source: r.sourceName })),
    }, { businessId: biz.id, userId: ctx.user.id, summary: type });
    ownerMessage = out.owner_message; replyDraft = out.reply_draft;
  } catch {
    replyDraft = [`Reply to ${type}${n.ref_no ? ` (${n.ref_no})` : ""} — ${rule.replyForm}`, "",
      `Amount in notice: ${money(rec.gapPaise, "en")}.`,
      ...rec.lines.filter((l) => l.usedPaise > 0).map((l) => `• ${l.kind}: ${money(l.usedPaise, "en")} (bills ${nos(l.billIds)})`),
      rec.payViaDrc03Paise ? `The balance of ${money(rec.payViaDrc03Paise, "en")} will be paid through DRC-03.` : "No balance is payable.",
      "", "Authorised signatory"].join("\n");
  }

  const [row] = await db.insert(t.notices).values({
    businessId: biz.id, filePath, summary: { text: (v.notice_text ?? "").slice(0, 4000) }, noticeType: type, refNo: n.ref_no, period, issuedOn,
    gapPaise: rec.gapPaise, explanations: rec.lines, explainedPaise: rec.explainedPaise, drc03Paise: rec.payViaDrc03Paise,
    status: "draft_ready", reply: { draft: replyDraft, form: rule.replyForm },
  }).returning();
  await audit(biz.id, ctx.user.id, "notice.triaged", { noticeId: row.id, type, gap: rec.gapPaise, drc03: rec.payViaDrc03Paise });

  const accs = await accountantsOf(biz.id);
  const lines = [
    ctx.t("notice_triage_title", { type, ref: n.ref_no ?? "" }), "",
    ctx.t("notice_clock", { date: dmy(clock.dueOn), days: clock.daysLeft }),
    ...(rule.blocksGstr1 ? [ctx.t("notice_rule596")] : []),
    "", ctx.t("notice_amounts", { gap: money(rec.gapPaise, ctx.lang), explained: money(rec.explainedPaise, ctx.lang), pay: money(rec.payViaDrc03Paise, ctx.lang) }),
    ...(ownerMessage ? ["", ownerMessage] : []),
    "", ctx.t(accs.length ? "notice_sent_ca" : "notice_no_ca"),
  ];
  ctx.say(lines.join("\n"));
  for (const a of accs) {
    await notify(a.id, [{ type: "link", text: tr(a.lang, "notice_for_ca", { business: biz.name, type, date: dmy(clock.dueOn), drc03: money(rec.payViaDrc03Paise, a.lang) }),
      url: `${env.APP_URL}/ca/notices/${row.id}`, label: tr(a.lang, "b_review") }]);
  }
}

/** Accountant sign-off: the reply goes to the (simulated) portal and the owner is told. */
export async function approveNotice(accountantId: string, noticeId: string) {
  const nt = await db.query.notices.findFirst({ where: eq(t.notices.id, noticeId) });
  if (!nt || nt.status === "replied") return null;
  const link = await db.query.accountantLinks.findFirst({ where: and(eq(t.accountantLinks.accountantId, accountantId), eq(t.accountantLinks.businessId, nt.businessId)) });
  if (!link) return null;
  const r = await portal.replyNotice({ businessId: nt.businessId, noticeType: nt.noticeType ?? "" });
  const [done] = await db.update(t.notices).set({ status: "replied" satisfies NoticeStatus, approvedBy: accountantId, approvedAt: new Date(), simRef: r.ref })
    .where(eq(t.notices.id, noticeId)).returning();
  await audit(nt.businessId, accountantId, "notice.reply_signed_simulated", { noticeId, ref: r.ref }, { verification: "session" });
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, nt.businessId) });
  if (biz?.ownerId) {
    const owner = await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) });
    if (owner) await notify(owner.id, [{ type: "text", text: `${tr(owner.lang, "notice_replied", { type: nt.noticeType ?? "", ref: r.ref })}\n${SIM_BADGE}` }]);
  }
  return done;
}

/** Scheduler: countdown alerts at 3 days, 1 day and when the reply is overdue. */
export async function noticeTick(now = new Date()) {
  const open = await db.query.notices.findMany({ where: inArray(t.notices.status, ["open", "draft_ready", "ca_approved"]) });
  let sent = 0;
  for (const nt of open) {
    if (!nt.noticeType || !nt.issuedOn) continue;
    const c = noticeClock(nt.noticeType, nt.issuedOn, now);
    const stage = c.overdue ? "overdue" : c.daysLeft <= 1 ? "d1" : c.daysLeft <= 3 ? "d3" : null;
    if (!stage || nt.alertStage === stage) continue;
    const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, nt.businessId) });
    const people = [...(biz?.ownerId ? [biz.ownerId] : []), ...(await accountantsOf(nt.businessId)).map((a) => a.id)];
    for (const uid of people) {
      const u = await db.query.users.findFirst({ where: eq(t.users.id, uid) });
      if (!u) continue;
      const key = stage === "overdue" ? "notice_overdue" : "notice_due_soon";
      const extra = stage === "overdue" && c.gstr1Blocked ? `\n${tr(u.lang, "notice_rule596")}` : "";
      await notify(u.id, [{ type: "text", text: tr(u.lang, key, { type: nt.noticeType, date: dmy(c.dueOn), days: c.daysLeft }) + extra }]);
    }
    await db.update(t.notices).set({ alertStage: stage }).where(eq(t.notices.id, nt.id));
    sent++;
  }
  return sent;
}
