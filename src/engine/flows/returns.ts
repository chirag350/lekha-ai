import crypto from "node:crypto";
import { portalGuide, portalGuideMessages } from "../portalguide";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, t } from "@/db";
import { buildGstr1, buildGstr3b, gstr1PortalJson, type ReturnBill, type Reversal } from "@/gst/returns";
import { currentPeriod, previousPeriod, periodOf, todayIST, daysBetween } from "@/gst/period";
import { returnPeriod, returnMonths, returnDue, quarterLabel, quarterEnd, quarterMonths, dueDatesFor, isQuarterEnd, type FilingFrequency } from "@/gst/qrmp";
import { preflight, liabilityLocked, salesFixRoute, type PreflightIssue } from "@/gst/preflight";
import { effectiveImsStatus } from "@/gst/ims";
import { paymentDeadline, rule37Reversal } from "@/gst/payment";
import { portal, SIM_BADGE } from "@/portal";
import type { ImsStatus } from "@/db/schema";
import { runAgent } from "@/agents/run";
import { returnPdf } from "@/lib/pdf";
import { putFile } from "@/lib/storage";
import { env } from "@/lib/env";
import { makeToken } from "@/lib/tokens";
import { audit, type Ctx } from "../ctx";
import { money, monthName, dmy, tr } from "../i18n";
import { notify } from "../deliver";

export type GstReturn = typeof t.gstReturns.$inferSelect;

/** Default period: last month until its due date (20th), then this month. */
export function defaultPeriod(now = new Date()) {
  const cur = currentPeriod(now);
  const day = Number(new Date(now.getTime() + 5.5 * 3600_000).toISOString().slice(8, 10));
  return day <= 20 ? previousPeriod(cur) : cur;
}

/**
 * The return to work on now for this business: monthly as above; QRMP — the last quarter until its GSTR-3B due date
 * (22nd/24th), then the current quarter.
 */
export function defaultPeriodFor(biz: { filingFrequency: FilingFrequency; stateCode: string | null }, now = new Date()) {
  if (biz.filingFrequency !== "QRMP") return defaultPeriod(now);
  const today = todayIST(now);
  const lastQuarter = quarterEnd(previousPeriod(quarterMonths(currentPeriod(now))[0]));
  return today <= returnDue(lastQuarter, "QRMP", biz.stateCode) ? lastQuarter : returnPeriod(currentPeriod(now), "QRMP");
}

/** Builds (or rebuilds) the draft return from confirmed bills. Numbers come only from tested code. */
export async function buildReturn(businessId: string, asked: string): Promise<GstReturn | null> {
  const biz = (await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) }))!;
  // QRMP: one return per quarter, stored under the quarter's last month, covering all three months.
  const freq = biz.filingFrequency;
  const period = returnPeriod(asked, freq);
  const months = returnMonths(period, freq);
  const existing = await db.query.gstReturns.findFirst({ where: and(eq(t.gstReturns.businessId, businessId), eq(t.gstReturns.period, period)) });
  if (existing && existing.status !== "draft") return existing;
  const all = await db.query.bills.findMany({ where: and(eq(t.bills.businessId, businessId), inArray(t.bills.period, months), eq(t.bills.status, "confirmed")) });
  const bills = all.filter((b) => b.docType !== "DELIVERY_CHALLAN");
  if (!bills.length) return null;
  const ids = bills.map((b) => b.id);
  const checks = await db.query.creditChecks.findMany({ where: inArray(t.creditChecks.billId, ids) });
  const decisions = await db.query.billDecisions.findMany({ where: inArray(t.billDecisions.billId, ids) });
  const today = todayIST();
  const rb: ReturnBill[] = bills.filter((b) => b.kind).map((b) => toReturnBill(b, checks, decisions, today, freq));
  const reversals = (await Promise.all(months.map((m) => rule37Reversals(businessId, m, today, freq)))).flat();
  const g3 = buildGstr3b(rb, { reversals: reversals.map((r) => r.rev) });
  const g1 = buildGstr1(rb, biz.stateCode);
  const pf = preflight({ businessStateCode: biz.stateCode, sales: rb.filter((b) => b.kind === "sale"), purchases: rb.filter((b) => b.kind === "purchase"),
    gstr1: g1, gstr3bOutward: { igst: g3.outward.igst, cgst: g3.outward.cgst, sgst: g3.outward.sgst, cess: g3.outward.cess } });
  const prev = (existing?.data ?? {}) as { gstr1a?: { billId: string; at: string }[] };
  const extra = reversals.map((r) => r.bill);
  const data = {
    gstr3b: g3, gstr1: g1, dueDate: returnDue(period, freq, biz.stateCode), preflight: pf.issues, locked: liabilityLocked(period), gstr1a: prev.gstr1a ?? [],
    frequency: freq, months, quarter: freq === "QRMP" ? quarterLabel(period) : null,
    dues: months.flatMap((m) => dueDatesFor(m, freq, biz.stateCode).map((d) => ({ ...d, month: m }))),
    // QRMP months 1–2: B2B sales that can go in the optional IFF (by the 13th of the next month) so buyers get credit sooner.
    iff: freq === "QRMP" ? months.filter((m) => !isQuarterEnd(m)).map((m) => ({ month: m, due: dueDatesFor(m, freq, biz.stateCode)[0].due,
      billIds: bills.filter((b) => b.kind === "sale" && b.partyGstin && b.period === m).map((b) => b.id) })) : [],
    gstr1Json: biz.gstin ? gstr1PortalJson(biz.gstin, period, g1) : null,
    bills: Object.fromEntries([...bills, ...extra].map((b) => [b.id, { no: b.invoiceNo, party: b.partyName, date: b.invoiceDate, total: b.totalPaise, kind: b.kind }])),
  };
  const [row] = await db.insert(t.gstReturns).values({ businessId, period, data }).onConflictDoUpdate({
    target: [t.gstReturns.businessId, t.gstReturns.period], set: { data },
  }).returning();
  return row;
}

type BillRow = typeof t.bills.$inferSelect;
const DECISION: Record<ImsStatus, "accept" | "reject" | "wait" | null> = { ACCEPTED: "accept", DEEMED_ACCEPTED: "accept", REJECTED: "reject", PENDING: "wait", PENDING_ACTION: null };
const taxOf = (b: { cgstPaise: number; sgstPaise: number; igstPaise: number; cessPaise: number }) => b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise;

function toReturnBill(b: BillRow, checks: { billId: string; status: "filed" | "not_filed" | "not_checked" }[],
  decisions: { billId: string; decision: "accept" | "reject" | "wait" | null }[], today: string, freq: FilingFrequency = "MONTHLY"): ReturnBill {
  const docType = b.docType ?? (b.kind === "sale" ? "SALE" : "PURCHASE");
  // IMS status is the owner's choice as the portal sees it (untouched records become deemed accepted on the 14th).
  const ims = b.imsStatus && b.period ? effectiveImsStatus({ status: b.imsStatus, docType: docType === "CREDIT_NOTE" ? "credit_note" : "invoice", period: b.period, today, freq }) : null;
  const decision = ims ? DECISION[ims] : decisions.find((d) => d.billId === b.id)?.decision ?? null;
  // A credit note deemed accepted without a declaration: the portal reverses the full credit.
  const reversalPaise = docType === "CREDIT_NOTE" && decision === "accept" ? (b.reversalKind ? b.reversalPaise : taxOf(b)) : 0;
  return {
    id: b.id, kind: b.kind!, partyGstin: b.partyGstin, partyName: b.partyName, invoiceNo: b.invoiceNo, invoiceDate: b.invoiceDate,
    placeOfSupply: b.placeOfSupply, items: b.items, taxablePaise: b.taxablePaise, cgstPaise: b.cgstPaise, sgstPaise: b.sgstPaise,
    igstPaise: b.igstPaise, cessPaise: b.cessPaise, totalPaise: b.totalPaise,
    filing: checks.find((c) => c.billId === b.id)?.status ?? "not_checked",
    decision, docType, reversalPaise, reverseCharge: b.reverseCharge ?? undefined,
    blockedCreditPaise: b.blockedOverrideReason ? 0 : b.blockedCreditPaise,
    blocked: b.issues.some((i) => i.code === "not_your_gstin" || i.code === "credit_time_over" || i.code === "duplicate"),
  };
}

/**
 * Rule 37 reversals for this return: purchase bills whose 180-day payment deadline fell in this month and that are
 * still not fully paid. Only credit that was actually taken (filed, not rejected) is reversed, minus blocked credit.
 */
async function rule37Reversals(businessId: string, period: string, today: string, freq: FilingFrequency = "MONTHLY"): Promise<{ rev: Reversal; bill: BillRow }[]> {
  const unpaid = await db.query.bills.findMany({ where: and(eq(t.bills.businessId, businessId), eq(t.bills.kind, "purchase"), eq(t.bills.status, "confirmed"),
    inArray(t.bills.docType, ["PURCHASE", "DEBIT_NOTE"]), inArray(t.bills.paymentStatus, ["UNPAID", "PART_PAID"])) });
  const due = unpaid.filter((b) => b.invoiceDate && periodOf(paymentDeadline(b.invoiceDate)) === period && paymentDeadline(b.invoiceDate) < today);
  if (!due.length) return [];
  const checks = await db.query.creditChecks.findMany({ where: inArray(t.creditChecks.billId, due.map((b) => b.id)) });
  const out: { rev: Reversal; bill: BillRow }[] = [];
  for (const b of due) {
    const rb = toReturnBill(b, checks, [], today, freq);
    if (rb.filing !== "filed" || rb.decision === "reject" || rb.decision === "wait" || rb.blocked) continue;
    const credit = taxOf(b) - (rb.blockedCreditPaise ?? 0);
    const amount = rule37Reversal({ creditPaise: credit, totalPaise: b.totalPaise, paidPaise: b.paidPaise });
    if (amount <= 0) continue;
    const f = (x: number) => Math.round((x * amount) / taxOf(b));
    out.push({ rev: { billId: b.id, heads: { igst: f(b.igstPaise), cgst: f(b.cgstPaise), sgst: f(b.sgstPaise), cess: f(b.cessPaise) } }, bill: b });
  }
  return out;
}

type Data = { gstr3b: ReturnType<typeof buildGstr3b>; dueDate: string; preflight?: PreflightIssue[]; locked?: boolean; gstr1a?: { billId: string; at: string }[];
  bills: Record<string, { no: string | null; party: string | null; date: string | null; total: number; kind: string }> };

export async function returnPdfFile(r: GstReturn, biz: { name: string; gstin: string | null }) {
  const d = r.data as unknown as Data;
  const pdf = await returnPdf({ business: biz, period: r.period, monthLabel: monthName(r.period, "en"), status: r.status, simRef: r.simRef,
    g3: d.gstr3b, bills: Object.fromEntries(Object.entries(d.bills).map(([k, v]) => [k, { ...v, date: dmy(v.date) }])), dueDate: dmy(d.dueDate) });
  const key = `returns/${r.businessId}/${r.period}-${r.status}.pdf`;
  await putFile(key, pdf, "application/pdf");
  return key;
}

export async function showReturn(ctx: Ctx, period = ctx.business ? defaultPeriodFor(ctx.business) : defaultPeriod()) {
  const biz = ctx.business!;
  const r = await buildReturn(biz.id, period);
  const month = biz.filingFrequency === "QRMP" ? quarterLabel(period) : monthName(period, ctx.lang);
  if (!r) { ctx.sayKey("return_empty", { month }); return; }
  const d = r.data as unknown as Data;
  const g = d.gstr3b;
  let summary = "";
  try {
    summary = (await runAgent("returns", {
      lang: ctx.lang, month, sales_taxable: money(g.outward.taxable, "en"),
      tax_on_sales: money(g.outward.igst + g.outward.cgst + g.outward.sgst + g.outward.cess, "en"),
      tax_credit_used: money(g.creditUsed.igst + g.creditUsed.cgst + g.creditUsed.sgst + g.creditUsed.cess, "en"),
      cash_to_pay: money(g.cashTotal, "en"), credit_waiting_on_suppliers: money(g.waitingTotal, "en"), due_date: dmy(d.dueDate),
    }, { businessId: biz.id, userId: ctx.user.id })).summary;
  } catch {
    summary = `${money(g.outward.taxable, ctx.lang)} → ${money(g.cashTotal, ctx.lang)} · ${dmy(d.dueDate)}`;
  }
  ctx.say(`${ctx.t("return_ready", { month })}\n\n${summary}`);
  const pf = d.preflight ?? [];
  const warn = pf.filter((i) => i.code !== "rcm_check");
  if (warn.length) ctx.say([ctx.t("preflight_title"), ...warn.map((i) => `• ${ctx.t(`pf_${i.code}` as Parameters<Ctx["t"]>[0], { bills: billNos(d, i.billIds), ...strParams(ctx, i.params) })}`)].join("\n"));
  if (d.locked) ctx.sayKey("hard_lock_note");
  for (const id of pf.find((i) => i.code === "rcm_check")?.billIds.slice(0, 3) ?? []) {
    ctx.buttons(ctx.t("rcm_ask", { no: d.bills[id]?.no ?? "", party: d.bills[id]?.party ?? "" }), [{ id: `rcm:y:${id}`, title: ctx.t("b_rcm_yes") }, { id: `rcm:n:${id}`, title: ctx.t("b_rcm_no") }]);
  }
  try {
    const key = await returnPdfFile(r, biz);
    ctx.push({ type: "document", filePath: key, filename: `GSTR-3B-${period}.pdf`, mime: "application/pdf", caption: ctx.t("return_pdf_caption", { month }) });
  } catch (e) { console.error("pdf", e); }
  if (r.status === "draft") ctx.buttons(ctx.t("m_return_d"), [{ id: `ret_ok:${r.id}`, title: ctx.t("b_approve") }, { id: `ret_guide:${r.id}`, title: ctx.t("b_portal_guide") }]);
  if (r.simRef) ctx.say(SIM_BADGE);
  else ctx.sayKey("return_already", { status: ctx.t(`status_${r.status}`) });
  if (ctx.channel !== "web") {
    const token = await makeToken("web_login", { minutes: 15, userId: ctx.user.id });
    ctx.push({ type: "link", text: ctx.t("b_details"), url: `${env.APP_URL}/auth/magic?t=${token}&next=/app/return/${period}`, label: ctx.t("b_details") });
  }
}

const billNos = (d: Data, ids: string[]) => ids.map((id) => d.bills[id]?.no ?? "?").slice(0, 5).join(", ");
const strParams = (ctx: Ctx, p?: Record<string, string | number>) =>
  Object.fromEntries(Object.entries(p ?? {}).map(([k, v]) => [k, typeof v === "number" ? money(v, ctx.lang) : v]));

/** Owner says whether a flagged purchase is under reverse charge; the draft is rebuilt. */
export async function rcmAnswer(ctx: Ctx, billId: string, yes: boolean) {
  const b = await db.query.bills.findFirst({ where: and(eq(t.bills.id, billId), eq(t.bills.businessId, ctx.business!.id)) });
  if (!b) return;
  await db.update(t.bills).set({ reverseCharge: yes }).where(eq(t.bills.id, b.id));
  await audit(b.businessId, ctx.user.id, "bill.reverse_charge", { billId: b.id, reverseCharge: yes }, { verification: ctx.channel === "web" ? "session" : "chat" });
  if (b.period) await buildReturn(b.businessId, b.period);
  ctx.sayKey(yes ? "rcm_saved_yes" : "rcm_saved_no", { no: b.invoiceNo ?? "" });
}

/**
 * Before a confirmed sale bill changes (or a new one is added) for a month whose GSTR-1 is already filed:
 * from July 2025, GSTR-3B sales tax is locked to GSTR-1/1A, so the change goes through GSTR-1A.
 * After GSTR-3B is filed, it must wait for a later GSTR-1. Returns false when the change must not go ahead.
 */
export async function salesChange(ctx: Ctx, b: { id: string; businessId: string; period: string | null }, opts: { added?: boolean } = {}) {
  if (!b.period) return true;
  const r = await db.query.gstReturns.findFirst({ where: and(eq(t.gstReturns.businessId, b.businessId), eq(t.gstReturns.period, b.period)) });
  const route = salesFixRoute({ period: b.period, gstr1Filed: !!r?.gstr1FiledAt || r?.status === "filed", gstr3bFiled: r?.status === "filed" });
  const month = monthName(b.period, ctx.lang);
  if (route === "amend_next_gstr1") { ctx.sayKey("sales_next_gstr1", { month }); return !!opts.added; }
  if (route === "gstr1a") { ctx.sayKey("sales_gstr1a", { month }); if (opts.added) await noteGstr1a(b.businessId, b.period, b.id); }
  return true;
}

/** Records a sale bill that goes into GSTR-1A for that month (kept across draft rebuilds). */
export async function noteGstr1a(businessId: string, period: string, billId: string) {
  const r = await db.query.gstReturns.findFirst({ where: and(eq(t.gstReturns.businessId, businessId), eq(t.gstReturns.period, period)) });
  if (!r?.gstr1FiledAt || r.status === "filed") return;
  const d = r.data as { gstr1a?: { billId: string; at: string }[] };
  if (d.gstr1a?.some((x) => x.billId === billId)) return;
  await db.update(t.gstReturns).set({ data: { ...r.data, gstr1a: [...(d.gstr1a ?? []), { billId, at: new Date().toISOString() }] } }).where(eq(t.gstReturns.id, r.id));
  await audit(businessId, null, "gstr1a.amendment_noted", { period, billId }, { role: "system" });
}

/** File only GSTR-1 (due by the 11th). Needs the owner's PIN, like any filing. */
export async function fileGstr1Only(returnId: string, actorId: string) {
  const r = await db.query.gstReturns.findFirst({ where: eq(t.gstReturns.id, returnId) });
  if (!r || r.gstr1FiledAt || r.status === "filed") return r ?? null;
  const g = await portal.fileGstr1({ businessId: r.businessId, period: r.period });
  const [done] = await db.update(t.gstReturns).set({ gstr1FiledAt: g.at, gstr1Ref: g.ref }).where(eq(t.gstReturns.id, r.id)).returning();
  await audit(r.businessId, actorId, "gstr1.filed_simulated", { returnId: r.id, ref: g.ref }, { verification: "pin" });
  return done;
}

const hashPin = (pin: string, salt = crypto.randomBytes(8).toString("hex")) => `${salt}:${crypto.scryptSync(pin, salt, 32).toString("hex")}`;
const checkPin = (pin: string, stored: string) => { const [salt] = stored.split(":"); return crypto.timingSafeEqual(Buffer.from(hashPin(pin, salt)), Buffer.from(stored)); };

export async function returnButton(ctx: Ctx, action: string, args: string[]): Promise<boolean> {
  const r = await db.query.gstReturns.findFirst({ where: eq(t.gstReturns.id, args[0]) });
  if (!r) return true;
  const biz = (await db.query.businesses.findFirst({ where: eq(t.businesses.id, r.businessId) }))!;
  const isOwner = biz.ownerId === ctx.user.id;
  const isAcc = !isOwner && !!(await db.query.accountantLinks.findFirst({ where: and(eq(t.accountantLinks.accountantId, ctx.user.id), eq(t.accountantLinks.businessId, biz.id)) }));
  if (!isOwner && !isAcc) { ctx.sayKey("ret_need_owner"); return true; }
  const month = monthName(r.period, ctx.lang);

  if (action === "ret_guide") {
    for (const m of portalGuideMessages(portalGuide(r, ctx.lang, { demo: biz.isDemo }))) ctx.say(m);
    return true;
  }
  if (action === "ret_stop") {
    if (!isOwner || r.status !== "approved") { ctx.sayKey("return_already", { status: ctx.t(`status_${r.status}`) }); return true; }
    await db.update(t.gstReturns).set({ status: "draft", approvedBy: null, approvedAt: null, objectionUntil: null }).where(eq(t.gstReturns.id, r.id));
    await audit(biz.id, ctx.user.id, "return.stopped", { returnId: r.id });
    ctx.sayKey("return_stopped", { month });
    return true;
  }
  if (r.status !== "draft") { ctx.sayKey("return_already", { status: ctx.t(`status_${r.status}`) }); return true; }
  if (isAcc) { await accountantApprove(ctx.user.id, r); ctx.sayKey("saved"); return true; }
  if (!ctx.user.pinHash) { await ctx.setState({ step: "set_pin", returnId: r.id }); ctx.sayKey("set_pin"); return true; }
  await ctx.setState({ step: "enter_pin", returnId: r.id, tries: 0, month });
  ctx.sayKey("enter_pin", { month });
  return true;
}

/** Text replies while setting or entering a PIN. */
export async function pinStep(ctx: Ctx, text: string) {
  const pin = text.replace(/\s/g, "");
  const st = ctx.state as { step: string; returnId: string; first?: string; tries?: number; month?: string };
  if (!/^\d{4}$/.test(pin)) { ctx.sayKey(st.step === "enter_pin" ? "enter_pin" : "set_pin", { month: st.month ?? "" }); return; }
  if (st.step === "set_pin") { await ctx.setState({ ...st, step: "confirm_pin", first: pin }); ctx.sayKey("confirm_pin"); return; }
  if (st.step === "confirm_pin") {
    if (pin !== st.first) { await ctx.setState({ ...st, step: "set_pin", first: undefined }); ctx.sayKey("pin_mismatch"); return; }
    [ctx.user] = await db.update(t.users).set({ pinHash: hashPin(pin) }).where(eq(t.users.id, ctx.user.id)).returning();
    ctx.sayKey("pin_set");
    return fileNow(ctx, st.returnId);
  }
  if (st.step === "enter_pin") {
    if (!checkPin(pin, ctx.user.pinHash!)) {
      const tries = (st.tries ?? 0) + 1;
      if (tries >= 3) { await ctx.clearState(); ctx.sayKey("pin_locked"); return; }
      await ctx.setState({ ...st, tries }); ctx.sayKey("pin_wrong", { left: 3 - tries }); return;
    }
    return fileNow(ctx, st.returnId);
  }
}

async function fileNow(ctx: Ctx, returnId: string) {
  await ctx.clearState();
  const r = await fileReturn(returnId, ctx.user.id, "pin");
  if (!r) return;
  if (r.status !== "filed") { ctx.sayKey("portal_down_return"); return; }
  ctx.say(`${ctx.t("return_filed", { ref: r.simRef! })}\n${SIM_BADGE}`);
  try {
    const key = await returnPdfFile(r, ctx.business!);
    ctx.push({ type: "document", filePath: key, filename: `GSTR-3B-${r.period}-filed.pdf`, mime: "application/pdf" });
  } catch { /* the text receipt is enough */ }
}

/**
 * Filing through the (simulated) portal connector. If the portal can't be reached, the person's approval is kept
 * (status "approved", due now) and the scheduler retries. Also pays the referral activation commission once.
 */
export async function fileReturn(returnId: string, actorId: string, verification: "pin" | "session" | "none" = "none") {
  const cur = await db.query.gstReturns.findFirst({ where: and(eq(t.gstReturns.id, returnId), inArray(t.gstReturns.status, ["draft", "approved"])) });
  if (!cur) return null;
  let g1: { ref: string; at: Date } | null = null, g3: { ref: string; at: Date };
  try {
    if (!cur.gstr1FiledAt) g1 = await portal.fileGstr1({ businessId: cur.businessId, period: cur.period });
    g3 = await portal.fileGstr3b({ businessId: cur.businessId, period: cur.period });
  } catch (e) {
    console.error("portal file", e);
    const [kept] = await db.update(t.gstReturns).set({ status: "approved", approvedBy: actorId, approvedAt: cur.approvedAt ?? new Date(), objectionUntil: new Date(),
      ...(g1 ? { gstr1FiledAt: g1.at, gstr1Ref: g1.ref } : {}) }).where(eq(t.gstReturns.id, cur.id)).returning();
    await audit(cur.businessId, actorId, "return.portal_retry_queued", { returnId: cur.id }, { verification });
    return kept;
  }
  const [r] = await db.update(t.gstReturns).set({
    status: "filed", approvedBy: cur.approvedBy ?? actorId, approvedAt: cur.approvedAt ?? new Date(), filedAt: g3.at, simRef: g3.ref,
    ...(g1 ? { gstr1FiledAt: g1.at, gstr1Ref: g1.ref } : {}),
  }).where(and(eq(t.gstReturns.id, returnId), inArray(t.gstReturns.status, ["draft", "approved"]))).returning();
  if (!r) return null;
  await audit(r.businessId, actorId, "return.filed_simulated", { returnId: r.id, ref: r.simRef }, { verification });
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, r.businessId) });
  if (biz?.referredBy) {
    const [c] = await db.insert(t.commissions).values({ accountantId: biz.referredBy, businessId: biz.id, kind: "activation", period: null, amountPaise: 200_00 })
      .onConflictDoNothing().returning();
    if (c) {
      const acc = await db.query.users.findFirst({ where: eq(t.users.id, biz.referredBy) });
      if (acc) await notify(acc.id, [{ type: "text", text: tr(acc.lang, "commission_earned", { amount: money(c.amountPaise, acc.lang), business: biz.name }) }]);
    }
  }
  return r;
}

/** Accountant approval: the owner is told and has 24 hours to stop it before the (simulated) filing. */
export async function accountantApprove(accountantId: string, r: GstReturn) {
  const until = new Date(Date.now() + 24 * 3600_000);
  await db.update(t.gstReturns).set({ status: "approved", approvedBy: accountantId, approvedAt: new Date(), objectionUntil: until }).where(eq(t.gstReturns.id, r.id));
  await audit(r.businessId, accountantId, "return.approved_by_accountant", { returnId: r.id });
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, r.businessId) });
  const acc = await db.query.users.findFirst({ where: eq(t.users.id, accountantId) });
  const owner = biz?.ownerId ? await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) }) : null;
  if (owner) await notify(owner.id, [{ type: "buttons", text: tr(owner.lang, "acc_approved_owner", { name: acc?.name ?? "", month: monthName(r.period, owner.lang) }),
    buttons: [{ id: `ret_stop:${r.id}`, title: tr(owner.lang, "b_stop") }] }]);
}

/** Scheduler: file returns whose 24-hour objection window has passed. */
export async function fileDueApprovals() {
  const due = await db.query.gstReturns.findMany({ where: (g, { and, eq, lt }) => and(eq(g.status, "approved"), lt(g.objectionUntil, new Date())) });
  for (const r of due) {
    const done = await fileReturn(r.id, r.approvedBy!);
    if (done?.status !== "filed") continue;
    const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, r.businessId) });
    const owner = biz?.ownerId ? await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) }) : null;
    if (owner) await notify(owner.id, [{ type: "text", text: `${tr(owner.lang, "return_filed", { ref: done.simRef ?? "" })}\n${SIM_BADGE}` }]);
  }
}

/**
 * Scheduler: a reminder 3 days before each due date for last month — GSTR-1 and GSTR-3B (monthly); IFF (optional),
 * PMT-06, then GSTR-1 and GSTR-3B after the quarter (QRMP). Once per due date; skipped when already filed or when the
 * business has no bills for it. Includes how many pre-flight checks still need a look.
 */
export async function dueTick(now = new Date()) {
  const today = todayIST(now);
  const prev = previousPeriod(currentPeriod(now));
  let sent = 0;
  for (const biz of await db.query.businesses.findMany()) {
    if (!biz.ownerId) continue;
    for (const d of dueDatesFor(prev, biz.filingFrequency, biz.stateCode)) {
      const left = daysBetween(today, d.due);
      if (left < 0 || left > 3) continue;
      const rp = returnPeriod(prev, biz.filingFrequency);
      const ret = await db.query.gstReturns.findFirst({ where: and(eq(t.gstReturns.businessId, biz.id), eq(t.gstReturns.period, rp)) });
      if (ret?.status === "filed" || (d.kind === "GSTR1" && ret?.gstr1FiledAt)) continue;
      const months = d.kind === "IFF" || d.kind === "PMT06" ? [prev] : returnMonths(rp, biz.filingFrequency);
      const has = await db.query.bills.findFirst({ where: and(eq(t.bills.businessId, biz.id), inArray(t.bills.period, months), eq(t.bills.status, "confirmed")), columns: { id: true } });
      if (!has) continue;
      const done = await db.query.auditLog.findFirst({ where: and(eq(t.auditLog.businessId, biz.id), eq(t.auditLog.action, "due.reminder"),
        sql`${t.auditLog.meta}->>'kind' = ${d.kind}`, sql`${t.auditLog.meta}->>'due' = ${d.due}`) });
      if (done) continue;
      const owner = await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) });
      if (!owner) continue;
      const L = owner.lang;
      const label = biz.filingFrequency === "QRMP" && d.kind !== "IFF" && d.kind !== "PMT06" ? quarterLabel(rp) : monthName(prev, L);
      const pf = ((ret?.data ?? {}) as { preflight?: unknown[] }).preflight?.length ?? 0;
      const text = [tr(L, "due_reminder", { what: tr(L, `due_${d.kind}`), period: label, date: dmy(d.due), days: left }),
        ...(d.optional ? [tr(L, "due_optional")] : []), ...(pf ? [tr(L, "due_preflight", { count: pf })] : [])].join("\n");
      await notify(owner.id, [{ type: "buttons", text, buttons: [{ id: "menu:return", title: tr(L, "m_return") }] }]);
      await audit(biz.id, null, "due.reminder", { kind: d.kind, due: d.due, period: rp }, { role: "system" });
      sent++;
    }
  }
  return sent;
}

/** Owner's choice of monthly or quarterly (QRMP) filing, as registered on the GST portal. */
export async function setFilingFrequency(ctx: Ctx, freq: FilingFrequency) {
  const biz = ctx.business!;
  [ctx.business] = await db.update(t.businesses).set({ filingFrequency: freq }).where(eq(t.businesses.id, biz.id)).returning();
  await audit(biz.id, ctx.user.id, "business.filing_frequency", { from: biz.filingFrequency, to: freq }, { verification: ctx.channel === "web" ? "session" : "chat" });
  ctx.sayKey(freq === "QRMP" ? "filing_saved_qrmp" : "filing_saved_monthly");
}
