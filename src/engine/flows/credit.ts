import { stage } from "@/lib/progress";
import { and, eq, inArray, isNotNull, ne, sql } from "drizzle-orm";
import { db, t } from "@/db";
import type { FilingFrequency, FilingStatus, ImsStatus, Lang } from "@/db/schema";
import { waLink } from "@/channels/whatsapp";
import { applyImsAction, deemedWarningDue, effectiveImsStatus, gstr2bDate, type ImsAction, type ReversalDeclaration } from "@/gst/ims";
import { rule37Status } from "@/gst/payment";
import { validOverrideReason } from "@/gst/blocked";
import { toPaise } from "@/gst/money";
import { previousPeriod, currentPeriod, todayIST } from "@/gst/period";
import { portal, SIM_BADGE } from "@/portal";
import { returnPeriod, returnMonths, quarterLabel } from "@/gst/qrmp";
import { vendorScores, type VendorScore } from "@/lib/vendors";
import { audit, type Ctx } from "../ctx";
import { money, dmy, monthName, tr } from "../i18n";
import { notify } from "../deliver";
import { issueText, blockedText, type Bill } from "./bills";

const REJECT_CODES = ["not_your_gstin", "wrong_tax_type", "gstin_invalid", "total_mismatch", "duplicate"];
export const creditOf = (b: Pick<Bill, "cgstPaise" | "sgstPaise" | "igstPaise" | "cessPaise">) => b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise;
const normInv = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/^0+/, "");

/** Real filing status: from GSTR-2B entries, a person's mark, or labelled demo data. Never guessed. */
export async function filingStatusFor(b: Bill): Promise<{ status: FilingStatus; source: "gstr2b" | "none" }> {
  if (!b.partyGstin || !b.invoiceNo) return { status: "not_checked", source: "none" };
  const entries = await db.query.gstr2bEntries.findMany({ where: and(eq(t.gstr2bEntries.businessId, b.businessId), eq(t.gstr2bEntries.supplierGstin, b.partyGstin)) });
  if (entries.some((e) => normInv(e.invoiceNo) === normInv(b.invoiceNo!))) return { status: "filed", source: "gstr2b" };
  if (b.period) {
    const upload = await db.query.gstr2bUploads.findFirst({ where: and(eq(t.gstr2bUploads.businessId, b.businessId), eq(t.gstr2bUploads.period, b.period)) });
    if (upload) return { status: "not_filed", source: "gstr2b" };
  }
  return { status: "not_checked", source: "none" };
}

export function recommend(b: Bill, status: FilingStatus): { rec: "accept" | "reject" | "wait"; reason: string } {
  const bad = b.issues.find((i) => REJECT_CODES.includes(i.code));
  if (bad) return { rec: "reject", reason: bad.code };
  if (status === "filed") return { rec: "accept", reason: "filed_clean" };
  return { rec: "wait", reason: status };
}

const verifiedBy = (ctx: Ctx) => (ctx.channel === "web" ? "session" as const : "chat" as const);
const decisionOf: Record<ImsAction, "accept" | "reject" | "wait"> = { accept: "accept", reject: "reject", pending: "wait" };

export async function runCreditGuard(ctx: Ctx, b: Bill) {
  stage("credit");
  if (b.docType === "CREDIT_NOTE") return creditNoteCard(ctx, b);
  const existing = await db.query.creditChecks.findFirst({ where: eq(t.creditChecks.billId, b.id) });
  const { status, source } = existing && existing.source !== "none" ? { status: existing.status, source: existing.source } : await filingStatusFor(b);
  const credit = creditOf(b);
  await db.insert(t.creditChecks).values({ billId: b.id, businessId: b.businessId, status, source, creditPaise: credit, checkedAt: source !== "none" ? new Date() : null })
    .onConflictDoUpdate({ target: t.creditChecks.billId, set: { status, source, creditPaise: credit } });
  const { rec, reason } = recommend(b, status);
  await db.insert(t.billDecisions).values({ billId: b.id, recommendation: rec, reasonCode: reason })
    .onConflictDoUpdate({ target: t.billDecisions.billId, set: { recommendation: rec, reasonCode: reason } });

  const probs = b.issues.map((i) => issueText(ctx, i)).join("; ");
  const ownerMessage = rec === "reject"
    ? ctx.t("cg_owner_reject", { no: b.invoiceNo ?? "—", problems: probs || reason, amount: money(credit, ctx.lang) })
    : status === "filed"
      ? ctx.t("cg_owner_filed", { no: b.invoiceNo ?? "—", amount: money(credit, ctx.lang) })
      : status === "not_filed"
        ? ctx.t("cg_owner_not_filed", { no: b.invoiceNo ?? "—", amount: money(credit, ctx.lang) })
        : ctx.t("cg_owner_not_checked", { no: b.invoiceNo ?? "—", amount: money(credit, ctx.lang) });
  const reminder = status === "filed" && rec === "accept" ? "" : fallbackReminder(b, credit, ctx.lang);
  if (reminder) await db.insert(t.supplierReminders).values({ businessId: b.businessId, billId: b.id, text: reminder });

  const statusLine = status === "filed" ? ctx.t("status_filed") : status === "not_filed" ? ctx.t("status_not_filed", { amount: money(credit, ctx.lang) }) : ctx.t("status_not_checked");
  const vendor = b.partyGstin ? (await vendorScores(b.businessId, [b.partyGstin])).get(b.partyGstin) : undefined;
  const text = [ctx.t("credit_line", { amount: money(credit, ctx.lang) }), statusLine, vendor ? vendorLine(ctx, vendor) : "", ownerMessage, ctx.t(`rec_${rec}`)].filter(Boolean).join("\n\n");
  const buttons = rec === "accept"
    ? [{ id: `dec:accept:${b.id}`, title: ctx.t("b_accept") }, { id: `dec:reject:${b.id}`, title: ctx.t("b_reject") }]
    : rec === "reject"
      ? [{ id: `dec:reject:${b.id}`, title: ctx.t("b_reject") }, { id: `remind:${b.id}`, title: ctx.t("b_ask_fix") }, { id: `dec:accept:${b.id}`, title: ctx.t("b_accept") }]
      : [{ id: `remind:${b.id}`, title: ctx.t("b_remind") }, { id: `dec:wait:${b.id}`, title: ctx.t("b_wait") }, { id: `filed:${b.id}`, title: ctx.t("b_supplier_filed") }];
  ctx.buttons(text, buttons);
  // s.17(5): blocked credit is shown on its own card so the owner can keep it out or claim an exception (with a reason).
  if (b.blockedFlags.length && !b.blockedOverrideReason) {
    ctx.buttons(blockedText(ctx, b), [{ id: `blk_keep:${b.id}`, title: ctx.t("b_keep_out") }, { id: `blk_claim:${b.id}`, title: ctx.t("b_claim_exception") }]);
  }
}

/** A supplier's credit note: Accept (then declare the reversal), Reject or keep Pending — one tax period at most. */
async function creditNoteCard(ctx: Ctx, b: Bill) {
  const tax = creditOf(b);
  ctx.buttons(ctx.t("cn_card", { supplier: b.partyName ?? "—", no: b.invoiceNo ?? "", tax: money(tax, ctx.lang) }), [
    { id: `dec:accept:${b.id}`, title: ctx.t("b_accept") }, { id: `dec:reject:${b.id}`, title: ctx.t("b_reject") }, { id: `dec:wait:${b.id}`, title: ctx.t("b_wait") },
  ]);
}

/**
 * The owner's IMS choice (bots and web). Credit notes need a reversal declaration before acceptance; after the 14th
 * GSTR-2B is recomputed (simulated); a rejected credit note is reported to the accountant.
 */
export async function imsAct(ctx: Ctx, b: Bill, action: ImsAction, reversal?: ReversalDeclaration): Promise<boolean> {
  const docType = b.docType === "CREDIT_NOTE" ? "credit_note" as const : "invoice" as const;
  const period = b.period ?? currentPeriod();
  const freq = ctx.business?.filingFrequency ?? "MONTHLY";
  const ret = await db.query.gstReturns.findFirst({ where: and(eq(t.gstReturns.businessId, b.businessId), eq(t.gstReturns.period, returnPeriod(period, freq))) });
  const r = applyImsAction({ action, docType, period, today: todayIST(), gstr3bFiled: ret?.status === "filed", creditNoteTaxPaise: creditOf(b), reversal, freq });
  if (!r.ok) {
    if (r.reason === "needs_reversal_declaration") {
      ctx.buttons(ctx.t("cn_reversal_ask", { tax: money(creditOf(b), ctx.lang) }), [
        { id: `cnrev:full:${b.id}`, title: ctx.t("b_rev_full") }, { id: `cnrev:part:${b.id}`, title: ctx.t("b_rev_part") }, { id: `cnrev:none:${b.id}`, title: ctx.t("b_rev_none") },
      ]);
    } else ctx.sayKey(`ims_${r.reason}`);
    return false;
  }
  const decision = decisionOf[action];
  await db.update(t.bills).set({ imsStatus: r.status, imsActedAt: new Date(), imsActedBy: ctx.user.id,
    ...(docType === "credit_note" && action === "accept" ? { reversalKind: reversal!.kind, reversalPaise: r.reversalPaise } : {}) }).where(eq(t.bills.id, b.id));
  await db.insert(t.billDecisions).values({ billId: b.id, recommendation: decision, reasonCode: "owner", decision, decidedBy: ctx.user.id, decidedAt: new Date() })
    .onConflictDoUpdate({ target: t.billDecisions.billId, set: { decision, decidedBy: ctx.user.id, decidedAt: new Date() } });
  await audit(b.businessId, ctx.user.id, "ims.action", { billId: b.id, action, status: r.status, docType, reversalPaise: r.reversalPaise }, { verification: verifiedBy(ctx) });
  ctx.sayKey("decision_saved", { decision: ctx.t(`decision_${decision}`) });
  if (docType === "credit_note" && action === "accept") ctx.sayKey("cn_reversal_saved", { amount: money(r.reversalPaise, ctx.lang) });
  if (r.recompute2b) {
    try {
      const re = await portal.recomputeGstr2b({ businessId: b.businessId, period });
      await audit(b.businessId, ctx.user.id, "gstr2b.recompute_simulated", { period, ref: re.ref });
      ctx.say(`${ctx.t("ims_recomputed", { month: monthName(period, ctx.lang), ref: re.ref })}\n${SIM_BADGE}`);
    } catch { ctx.sayKey("portal_down"); }
  }
  if (r.notifyAccountant) {
    ctx.sayKey("cn_rejected_owner");
  }
  return true;
}

/** Rule 37: record a full or part payment to the supplier. */
export async function markPaid(ctx: Ctx, b: Bill, paidPaise: number) {
  const paid = Math.min(Math.max(0, paidPaise), b.totalPaise);
  const status = paid >= b.totalPaise ? "PAID" as const : paid > 0 ? "PART_PAID" as const : "UNPAID" as const;
  await db.update(t.bills).set({ paymentStatus: status, paidPaise: paid, paymentDate: todayIST() }).where(eq(t.bills.id, b.id));
  await audit(b.businessId, ctx.user.id, "bill.payment", { billId: b.id, paidPaise: paid, status }, { verification: verifiedBy(ctx) });
  ctx.sayKey(status === "PAID" ? "paid_saved" : "part_paid_saved", { amount: money(paid, ctx.lang), left: money(b.totalPaise - paid, ctx.lang) });
}

/** s.17(5) override: a person claims a legal exception and must say why. */
export async function overrideBlocked(ctx: Ctx, b: Bill, reason: string): Promise<boolean> {
  if (!validOverrideReason(reason)) { ctx.sayKey("blocked_reason_short"); return false; }
  await db.update(t.bills).set({ blockedOverrideReason: reason.trim().slice(0, 500), blockedOverrideBy: ctx.user.id, blockedOverrideAt: new Date(), blockedCreditPaise: 0 })
    .where(eq(t.bills.id, b.id));
  await audit(b.businessId, ctx.user.id, "blocked_credit.override", { billId: b.id, reason: reason.trim().slice(0, 500), cites: b.blockedFlags.map((h) => h.citation) },
    { verification: verifiedBy(ctx) });
  ctx.sayKey("blocked_override_saved");
  return true;
}

/** Polite supplier reminder in English, plus the owner's language when it isn't English (for forwarding on WhatsApp). */
export function fallbackReminder(b: Pick<Bill, "partyName" | "invoiceNo" | "invoiceDate" | "totalPaise">, credit: number, lang: Lang) {
  const vars = { supplier: b.partyName ?? "", no: b.invoiceNo ?? "", date: dmy(b.invoiceDate), amount: money(b.totalPaise, "en"), credit: money(credit, "en") };
  const en = tr("en", "supplier_reminder", vars);
  return lang === "en" ? en : `${en}\n\n${tr(lang, "supplier_reminder", vars)}`;
}

export async function creditButton(ctx: Ctx, action: string, args: string[]): Promise<boolean> {
  const biz = ctx.business;
  if (!biz) return false;
  const billId = args[args.length - 1];
  if (action === "rem_ok") {
    const r = await db.query.supplierReminders.findFirst({ where: and(eq(t.supplierReminders.id, billId), eq(t.supplierReminders.businessId, biz.id)) });
    if (!r) return true;
    await db.update(t.supplierReminders).set({ status: "approved", approvedAt: new Date() }).where(eq(t.supplierReminders.id, r.id));
    await audit(biz.id, ctx.user.id, "reminder.approved", { reminderId: r.id });
    if (ctx.channel === "whatsapp") ctx.push({ type: "link", text: ctx.t("reminder_ready"), url: waLink(r.text), label: ctx.t("reminder_open") });
    else if (ctx.channel === "telegram") ctx.push({ type: "link", text: ctx.t("reminder_ready"), url: `https://t.me/share/url?url=${encodeURIComponent(" ")}&text=${encodeURIComponent(r.text)}`, label: ctx.t("reminder_open") });
    else { ctx.sayKey("reminder_copy"); ctx.push({ type: "link", text: r.text, url: waLink(r.text), label: ctx.t("reminder_open") }); }
    return true;
  }
  const b = await db.query.bills.findFirst({ where: and(eq(t.bills.id, billId), eq(t.bills.businessId, biz.id)) });
  if (!b) return ["dec", "remind", "filed", "cnrev", "paid", "ppaid", "blk_keep", "blk_claim"].includes(action);
  if (action === "dec") {
    const a = args[0] === "accept" ? "accept" : args[0] === "reject" ? "reject" : "pending";
    await imsAct(ctx, b, a);
    return true;
  }
  if (action === "cnrev") {
    if (args[0] === "part") { await ctx.setState({ step: "cn_partial", billId: b.id }); ctx.sayKey("cn_partial_ask", { tax: money(creditOf(b), ctx.lang) }); return true; }
    await imsAct(ctx, b, "accept", { kind: args[0] === "full" ? "FULL" : "NO_REVERSAL" });
    return true;
  }
  if (action === "paid") { await markPaid(ctx, b, b.totalPaise); return true; }
  if (action === "ppaid") { await ctx.setState({ step: "pay_amount", billId: b.id }); ctx.sayKey("ask_paid_amount", { total: money(b.totalPaise, ctx.lang) }); return true; }
  if (action === "blk_keep") { ctx.sayKey("blocked_kept"); return true; }
  if (action === "blk_claim") { await ctx.setState({ step: "blocked_reason", billId: b.id }); ctx.sayKey("blocked_reason_ask", { cite: [...new Set(b.blockedFlags.map((h) => h.citation))].join("; ") }); return true; }
  if (action === "remind") {
    let r = await db.query.supplierReminders.findFirst({ where: eq(t.supplierReminders.billId, b.id), orderBy: (x, { desc }) => desc(x.createdAt) });
    if (!r) [r] = await db.insert(t.supplierReminders).values({ businessId: biz.id, billId: b.id, text: fallbackReminder(b, creditOf(b), ctx.lang) }).returning();
    ctx.sayKey("reminder_preview", { supplier: b.partyName ?? "" });
    ctx.buttons(r.text, [{ id: `rem_ok:${r.id}`, title: ctx.t("b_approve_send") }]);
    return true;
  }
  if (action === "filed") {
    await db.insert(t.creditChecks).values({ billId: b.id, businessId: biz.id, status: "filed", source: "manual", creditPaise: creditOf(b), checkedAt: new Date(), checkedBy: ctx.user.id })
      .onConflictDoUpdate({ target: t.creditChecks.billId, set: { status: "filed", source: "manual", checkedAt: new Date(), checkedBy: ctx.user.id } });
    await audit(biz.id, ctx.user.id, "credit.marked_filed", { billId: b.id });
    ctx.sayKey("marked_filed");
    return true;
  }
  return false;
}

export async function creditTotals(businessId: string, period: string, filingFrequency?: FilingFrequency) {
  const freq = filingFrequency ?? (await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId), columns: { filingFrequency: true } }))?.filingFrequency ?? "MONTHLY";
  const today = todayIST();
  const rows = await db.select({
    b: {
      docType: t.bills.docType,
      issues: t.bills.issues,
      imsStatus: t.bills.imsStatus,
      period: t.bills.period,
      blockedOverrideReason: t.bills.blockedOverrideReason,
      blockedCreditPaise: t.bills.blockedCreditPaise,
    },
    status: t.creditChecks.status,
    creditPaise: t.creditChecks.creditPaise,
    decision: t.billDecisions.decision,
  })
    .from(t.creditChecks)
    .innerJoin(t.bills, eq(t.bills.id, t.creditChecks.billId))
    .leftJoin(t.billDecisions, eq(t.billDecisions.billId, t.bills.id))
    .where(and(eq(t.creditChecks.businessId, businessId), eq(t.bills.period, period), eq(t.bills.status, "confirmed")));

  let safe = 0, risk = 0, unchecked = 0;
  const IMS_DEC: Record<ImsStatus, "accept" | "reject" | "wait" | null> = { ACCEPTED: "accept", DEEMED_ACCEPTED: "accept", REJECTED: "reject", PENDING: "wait", PENDING_ACTION: null };
  for (const { b, status, creditPaise, decision } of rows) {
    if (b.docType === "CREDIT_NOTE" || b.docType === "DELIVERY_CHALLAN") continue;
    if (b.issues.some((i) => i.code === "duplicate" || i.code === "not_your_gstin" || i.code === "credit_time_over")) continue;
    const ims = b.imsStatus && b.period ? effectiveImsStatus({ status: b.imsStatus, docType: "invoice", period: b.period, today, freq }) : null;
    const dec = ims ? IMS_DEC[ims] : decision ?? null;
    if (dec === "reject") continue;
    const blocked = b.blockedOverrideReason ? 0 : b.blockedCreditPaise;
    const eligible = Math.max(0, creditPaise - blocked);
    if (status === "filed" && dec !== "wait") safe += eligible;
    else if (status === "not_filed" || (status === "filed" && dec === "wait")) risk += eligible;
    else if (status === "not_checked") unchecked += eligible;
  }
  return { safe, risk, unchecked };
}

export async function showCredit(ctx: Ctx) {
  const biz = ctx.business!;
  const { defaultPeriodFor } = await import("./returns");
  const period = defaultPeriodFor(biz);
  const tot = await creditTotals(biz.id, period);
  const month = monthName(period, ctx.lang);
  if (!tot.safe && !tot.risk && !tot.unchecked) { ctx.sayKey("credit_summary_none", { month }); return; }
  const lines = [ctx.t("credit_summary", { month, safe: money(tot.safe, ctx.lang), risk: money(tot.risk, ctx.lang), unchecked: money(tot.unchecked, ctx.lang) })];
  const todo = await db.select({ id: t.bills.id, party: t.bills.partyName, no: t.bills.invoiceNo, credit: t.creditChecks.creditPaise, status: t.creditChecks.status })
    .from(t.creditChecks).innerJoin(t.bills, eq(t.bills.id, t.creditChecks.billId))
    .where(and(eq(t.creditChecks.businessId, biz.id), inArray(t.creditChecks.status, ["not_filed", "not_checked"]), eq(t.bills.status, "confirmed")))
    .orderBy(sql`${t.creditChecks.creditPaise} desc`).limit(5);
  if (todo.length) {
    lines.push("", ctx.t("credit_list_title"), ...todo.map((r) => `• ${r.party ?? "—"} · ${r.no ?? ""} · *${money(Number(r.credit), ctx.lang)}* ${r.status === "not_filed" ? "⚠️" : "🔎"}`));
  }
  const first = todo.find((r) => r.status === "not_filed") ?? todo[0];
  if (first) ctx.buttons(lines.join("\n"), [{ id: `remind:${first.id}`, title: ctx.t("b_remind") }, { id: "menu:2b", title: ctx.t("m_2b") }]);
  else ctx.say(lines.join("\n"));
}

/** Text replies for credit steps: partial reversal amount, part payment amount, override reason. */
export async function creditText(ctx: Ctx, text: string) {
  const { step, billId } = ctx.state as { step: string; billId: string };
  const b = await db.query.bills.findFirst({ where: and(eq(t.bills.id, billId), eq(t.bills.businessId, ctx.business!.id)) });
  if (!b) { await ctx.clearState(); return; }
  if (step === "blocked_reason") { if (await overrideBlocked(ctx, b, text)) await ctx.clearState(); return; }
  const p = toPaise(text);
  if (!p) { ctx.sayKey("field_bad_amount"); return; }
  if (step === "pay_amount") { await ctx.clearState(); return markPaid(ctx, b, p); }
  if (step === "cn_partial") {
    if (await imsAct(ctx, b, "accept", { kind: "PARTIAL", amountPaise: p })) await ctx.clearState();
    else ctx.sayKey("cn_partial_ask", { tax: money(creditOf(b), ctx.lang) });
  }
}

/**
 * Scheduler (IMS): before the 14th, warn owners about untouched supplier records (they become deemed accepted);
 * on/after the 14th, mark them deemed accepted, and lapse credit notes left Pending for more than one period.
 */
export async function imsTick(now = new Date()) {
  const today = todayIST(now);
  let warned = 0;
  // Warn each owner before their GSTR-2B date (the 14th after the month, or after the quarter for QRMP).
  const waiting = await db.selectDistinct({ id: t.businesses.id, ownerId: t.businesses.ownerId, freq: t.businesses.filingFrequency })
    .from(t.bills).innerJoin(t.businesses, eq(t.businesses.id, t.bills.businessId))
    .where(and(eq(t.bills.imsStatus, "PENDING_ACTION"), eq(t.bills.status, "confirmed")));
  for (const b of waiting) {
    if (!b.ownerId) continue;
    const period = returnPeriod(previousPeriod(currentPeriod(now)), b.freq);
    if (!deemedWarningDue(period, today, 3, b.freq)) continue;
    const already = await db.query.auditLog.findFirst({ where: and(eq(t.auditLog.businessId, b.id), eq(t.auditLog.action, "ims.deemed_warning"), sql`${t.auditLog.meta}->>'period' = ${period}`) });
    if (already) continue;
    const [r] = await db.select({ n: sql<number>`count(*)::int`, tax: sql<number>`coalesce(sum(${t.bills.cgstPaise} + ${t.bills.sgstPaise} + ${t.bills.igstPaise} + ${t.bills.cessPaise}),0)::bigint` })
      .from(t.bills).where(and(eq(t.bills.businessId, b.id), inArray(t.bills.period, returnMonths(period, b.freq)), eq(t.bills.imsStatus, "PENDING_ACTION"), eq(t.bills.status, "confirmed")));
    if (!r.n) continue;
    const owner = await db.query.users.findFirst({ where: eq(t.users.id, b.ownerId) });
    if (!owner) continue;
    const label = b.freq === "QRMP" ? quarterLabel(period) : monthName(period, owner.lang);
    await notify(owner.id, [{ type: "buttons", text: tr(owner.lang, "ims_deemed_warning", { count: r.n, month: label, date: dmy(gstr2bDate(period, b.freq)), tax: money(Number(r.tax), owner.lang) }),
      buttons: [{ id: "menu:credit", title: tr(owner.lang, "m_credit") }] }]);
    await audit(b.id, null, "ims.deemed_warning", { period, count: r.n, frequency: b.freq }, { role: "system" });
    warned++;
  }
  // Apply the portal's automatic rules to what we store.
  const open = await db.select({ id: t.bills.id, businessId: t.bills.businessId, imsStatus: t.bills.imsStatus, docType: t.bills.docType, period: t.bills.period, freq: t.businesses.filingFrequency })
    .from(t.bills).innerJoin(t.businesses, eq(t.businesses.id, t.bills.businessId))
    .where(and(inArray(t.bills.imsStatus, ["PENDING_ACTION", "PENDING"]), isNotNull(t.bills.period)));
  let deemed = 0;
  for (const b of open) {
    const eff = effectiveImsStatus({ status: b.imsStatus as ImsStatus, docType: b.docType === "CREDIT_NOTE" ? "credit_note" : "invoice", period: b.period!, today, freq: b.freq });
    if (eff === b.imsStatus) continue;
    await db.update(t.bills).set({ imsStatus: eff }).where(eq(t.bills.id, b.id));
    await audit(b.businessId, null, "ims.deemed_accepted", { billId: b.id, from: b.imsStatus }, { role: "system" });
    deemed++;
  }
  return { warned, deemed };
}

/** Scheduler (Rule 37): alerts at day 150, 170, 178 and when 180 days pass unpaid, with the credit to reverse. */
export async function rule37Tick(now = new Date()) {
  const today = todayIST(now);
  const rows = await db.select({ b: t.bills, ownerId: t.businesses.ownerId }).from(t.bills).innerJoin(t.businesses, eq(t.businesses.id, t.bills.businessId))
    .where(and(eq(t.bills.kind, "purchase"), eq(t.bills.status, "confirmed"), ne(t.bills.paymentStatus, "PAID"), isNotNull(t.bills.invoiceDate),
      inArray(t.bills.docType, ["PURCHASE", "DEBIT_NOTE"]), sql`${t.bills.invoiceDate} <= ${today}::date - 150`));
  let sent = 0;
  for (const { b, ownerId } of rows) {
    const st = rule37Status({ invoiceDate: b.invoiceDate!, today, totalPaise: b.totalPaise, paidPaise: b.paidPaise, creditPaise: creditOf(b) - b.blockedCreditPaise });
    if (!st.alert || String(st.alert) === b.paymentAlertStage || !ownerId) continue;
    const owner = await db.query.users.findFirst({ where: eq(t.users.id, ownerId) });
    if (!owner) continue;
    await notify(owner.id, [rule37Message(owner.lang, b, st)]);
    await db.update(t.bills).set({ paymentAlertStage: String(st.alert) }).where(eq(t.bills.id, b.id));
    await audit(b.businessId, null, "rule37.alert", { billId: b.id, stage: st.alert }, { role: "system" });
    sent++;
  }
  return sent;
}

export function rule37Message(L: Lang, b: Bill, st: ReturnType<typeof rule37Status>) {
  const vars = { supplier: b.partyName ?? "—", no: b.invoiceNo ?? "", date: dmy(b.invoiceDate), deadline: dmy(st.deadline), days: Math.max(0, st.daysLeft),
    unpaid: money(b.totalPaise - b.paidPaise, L), reverse: money(st.reversalPaise, L) };
  return { type: "buttons" as const, text: tr(L, st.alert === "overdue" ? "rule37_overdue" : "rule37_alert", vars),
    buttons: [{ id: `paid:${b.id}`, title: tr(L, "b_mark_paid") }, { id: `ppaid:${b.id}`, title: tr(L, "b_part_paid") }] };
}

/** "🟢 Supplier record: GREEN — 5 of 5 bills filed on time (from GSTR-2B)" — or not enough history yet. */
export function vendorLine(ctx: Ctx, v: VendorScore) {
  if (v.level === "INSUFFICIENT_DATA") return ctx.t("vendor_insufficient", { total: v.total });
  const icon = v.level === "GREEN" ? "🟢" : v.level === "AMBER" ? "🟠" : "🔴";
  return ctx.t("vendor_line", { icon, level: ctx.t(`vendor_${v.level}`), onTime: v.onTime, total: v.total, late: v.late, missing: v.missing,
    source: ctx.t(v.source === "demo" ? "vendor_src_demo" : "vendor_src_gstr2b") });
}
