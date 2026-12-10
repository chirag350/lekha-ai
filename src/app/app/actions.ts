"use server";
import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db, t } from "@/db";
import { requireOwner, requireAccountant } from "@/lib/guard";
import { Ctx } from "@/engine/ctx";
import { deliver } from "@/engine/deliver";
import { billButton, confirmBill as confirmBillFlow, recheck } from "@/engine/flows/bills";
import { checkGstin } from "@/gst/gstin";
import { creditButton, imsAct, markPaid, overrideBlocked } from "@/engine/flows/credit";
import { ewayButton, setDistance, extendEway } from "@/engine/flows/eway";
import { importGstr2b } from "@/engine/flows/g2b";
import { buildReturn, fileReturn, accountantApprove, rcmAnswer, fileGstr1Only, setFilingFrequency } from "@/engine/flows/returns";
import { approveNotice } from "@/engine/flows/notices";
import { notify } from "@/engine/deliver";
import { tr } from "@/engine/i18n";
import { audit } from "@/engine/ctx";
import { toPaise } from "@/gst/money";
import { upgrade, requestPayout, simulatePayout } from "@/engine/flows/account";
import { endSession } from "@/lib/session";
import { redirect } from "next/navigation";

/** Runs the same engine handler the bots use, and shows Lekha's reply in the web chat. */
async function viaEngine(fn: (ctx: Ctx) => Promise<unknown>) {
  const { user, business } = await requireOwner();
  const ctx = new Ctx(user, business, "web", null, {});
  await fn(ctx);
  await deliver(ctx.user, "web", ctx.out);
  revalidatePath("/app", "layout");
}

export async function confirmBill(id: string) { await viaEngine((c) => billButton(c, "bill_ok", [id])); }
export async function notABill(id: string) { await viaEngine((c) => billButton(c, "bill_not", [id])); }
export async function setKind(id: string, kind: "p" | "s") { await viaEngine((c) => billButton(c, "kind", [kind, id])); }

/** Direct manual edit of bill fields from the web UI (Manual Control), re-running deterministic checks. */
export async function editBillManually(id: string, form: FormData) {
  const { user, business, b } = await ownBill(id);
  if (!b) return { error: "none" as const };
  if (b.period) {
    const ret = await db.query.gstReturns.findFirst({ where: and(eq(t.gstReturns.businessId, business.id), eq(t.gstReturns.period, b.period)) });
    if (ret?.status === "filed") return { error: "filed" as const };
  }
  const kindRaw = String(form.get("kind") ?? "");
  const kind: "purchase" | "sale" | null = kindRaw === "sale" ? "sale" : kindRaw === "purchase" ? "purchase" : b.kind;
  const partyName = String(form.get("partyName") ?? "").trim().slice(0, 120) || null;
  const rawGstin = String(form.get("partyGstin") ?? "").trim().toUpperCase();
  let partyGstin: string | null = null;
  if (rawGstin) {
    const g = checkGstin(rawGstin);
    if (!g.ok) return { error: "gstin" as const };
    partyGstin = g.gstin;
  }
  const invoiceNo = String(form.get("invoiceNo") ?? "").trim().slice(0, 40) || null;
  const invoiceDate = String(form.get("invoiceDate") ?? "").trim();
  if (invoiceDate && (!/^\d{4}-\d{2}-\d{2}$/.test(invoiceDate) || Number.isNaN(Date.parse(invoiceDate)))) {
    return { error: "date" as const };
  }
  const num = (k: string) => toPaise(String(form.get(k) ?? "0"));
  const taxablePaise = num("taxable");
  const cgstPaise = num("cgst");
  const sgstPaise = num("sgst");
  const igstPaise = num("igst");
  const totalPaise = num("total");
  const confirmNow = form.get("confirmNow") === "on";
  const ext = (b.extraction ?? {}) as Record<string, unknown>;

  await db.update(t.bills).set({
    kind, partyName, partyGstin, invoiceNo, invoiceDate: invoiceDate || null,
    taxablePaise, cgstPaise, sgstPaise, igstPaise, totalPaise,
    extraction: { ...ext, needsRate: false, needsTaxAnswer: false, verifyMismatch: [] },
  }).where(eq(t.bills.id, id));

  const ctx = new Ctx(user, business, "web", null, {});
  await recheck(ctx, id);
  await audit(business.id, user.id, "bill.edited_manually", { billId: id }, { verification: "session" });
  const updated = await db.query.bills.findFirst({ where: eq(t.bills.id, id) });
  if (confirmNow && updated && updated.status === "needs_confirm") {
    await confirmBillFlow(ctx, updated);
    await deliver(ctx.user, "web", ctx.out);
  }
  revalidatePath("/app", "layout");
  return { ok: true as const };
}
export async function decide(id: string, d: "accept" | "reject" | "wait") { await viaEngine((c) => creditButton(c, "dec", [d, id])); }
export async function markFiled(id: string) { await viaEngine((c) => creditButton(c, "filed", [id])); }
export async function createEway(ewayId: string) { await viaEngine((c) => ewayButton(c, "eway_make", [ewayId])); }
export async function setEwayDistance(billId: string, km: number, odc = false) { await viaEngine((c) => setDistance(c, billId, Math.max(1, Math.round(km)), odc)); }
export async function ewayDelivered(ewayId: string) { await viaEngine((c) => ewayButton(c, "eway_done", [ewayId])); }
export async function extendEwayAction(ewayId: string, km: number) {
  const { user, business } = await requireOwner();
  const e = await db.query.ewayBills.findFirst({ where: and(eq(t.ewayBills.id, ewayId), eq(t.ewayBills.businessId, business.id)) });
  if (!e) return { error: "none" as const };
  const r = await extendEway(e, Math.max(1, Math.round(km)), user.id);
  revalidatePath("/app", "layout");
  return r.ok ? { ok: true as const, until: r.e.validUntil?.toISOString() ?? null, capped: r.capped } : { error: r.reason };
}

async function ownBill(id: string) {
  const { user, business } = await requireOwner();
  const b = await db.query.bills.findFirst({ where: and(eq(t.bills.id, id), eq(t.bills.businessId, business.id)) });
  return { user, business, b };
}
/** IMS accept with the credit-note reversal declaration (FULL / PARTIAL ₹ / NO_REVERSAL). */
export async function imsAccept(id: string, kind: "FULL" | "PARTIAL" | "NO_REVERSAL", rupees?: number) {
  const { b } = await ownBill(id);
  if (!b) return;
  await viaEngine((c) => imsAct(c, b, "accept", kind === "PARTIAL" ? { kind, amountPaise: toPaise(rupees ?? 0) } : { kind }));
}
/** Rule 37: full payment (rupees omitted) or the amount paid so far. */
export async function payBill(id: string, rupees?: number) {
  const { b } = await ownBill(id);
  if (!b) return;
  await viaEngine((c) => markPaid(c, b, rupees == null ? b.totalPaise : toPaise(rupees)));
}
export async function overrideBlockedAction(id: string, reason: string) {
  const { b } = await ownBill(id);
  if (!b) return { error: "none" as const };
  let ok = false;
  await viaEngine(async (c) => { ok = await overrideBlocked(c, b, reason); });
  return ok ? { ok: true as const } : { error: "reason" as const };
}
export async function rcmSet(id: string, yes: boolean) { await viaEngine((c) => rcmAnswer(c, id, yes)); }
export async function setFrequency(freq: "MONTHLY" | "QRMP") { await viaEngine((c) => setFilingFrequency(c, freq)); }

export async function uploadGstr2b(form: FormData) {
  const { user, business } = await requireOwner();
  const file = form.get("file");
  if (!(file instanceof File)) return { error: "no_file" as const };
  let json: unknown;
  try { json = JSON.parse(await file.text()); } catch { return { error: "bad" as const }; }
  const r = await importGstr2b(business.id, user.id, json);
  revalidatePath("/app", "layout");
  return r ? { ok: true as const, ...r } : { error: "bad" as const };
}

const pinOk = (pin: string, stored: string | null) => {
  if (!stored || !/^\d{4}$/.test(pin)) return false;
  const [salt, hash] = stored.split(":");
  const h = crypto.scryptSync(pin, salt, 32).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(h), Buffer.from(hash));
};

export async function approveReturn(period: string, pin: string) {
  const { user, business } = await requireOwner();
  if (!pinOk(pin, user.pinHash)) return { error: "pin" as const };
  const r = await buildReturn(business.id, period);
  if (!r) return { error: "none" as const };
  const filed = await fileReturn(r.id, user.id, "pin");
  revalidatePath("/app", "layout");
  // Portal down: the approval is kept and the scheduler files it in a few minutes.
  if (filed && filed.status !== "filed") return { ok: true as const, ref: null, queued: true as const };
  return { ok: true as const, ref: filed?.simRef ?? r.simRef };
}

/** File GSTR-1 only (by the 11th). Needs the owner's PIN like any filing. */
export async function fileGstr1Action(period: string, pin: string) {
  const { user, business } = await requireOwner();
  if (!pinOk(pin, user.pinHash)) return { error: "pin" as const };
  const r = await buildReturn(business.id, period);
  if (!r) return { error: "none" as const };
  try {
    const done = await fileGstr1Only(r.id, user.id);
    revalidatePath("/app", "layout");
    return { ok: true as const, ref: done?.gstr1Ref ?? null };
  } catch { return { error: "portal" as const }; }
}

export async function goPlus() { const { user, business } = await requireOwner(); await upgrade(business.id, user.id); revalidatePath("/app", "layout"); }

export async function caApprove(returnId: string) {
  const acc = await requireAccountant();
  const r = await db.query.gstReturns.findFirst({ where: eq(t.gstReturns.id, returnId) });
  if (!r || r.status !== "draft") return;
  const link = await db.query.accountantLinks.findFirst({ where: and(eq(t.accountantLinks.accountantId, acc.id), eq(t.accountantLinks.businessId, r.businessId)) });
  if (!link) return;
  await accountantApprove(acc.id, r);
  revalidatePath("/ca", "layout");
}
export async function caApproveNotice(id: string) {
  const acc = await requireAccountant();
  try { await approveNotice(acc.id, id); } catch { return { error: "portal" as const }; }
  revalidatePath("/ca", "layout");
  return { ok: true as const };
}

/** The accountant answers a question Lekha wasn't sure about; the answer goes to the owner on their channel. */
export async function caAnswerQuestion(id: string, answer: string) {
  const acc = await requireAccountant();
  const text = answer.trim();
  if (text.length < 2) return { error: "empty" as const };
  const q = await db.query.questions.findFirst({ where: eq(t.questions.id, id) });
  if (!q?.businessId || q.status === "answered") return { error: "none" as const };
  const link = await db.query.accountantLinks.findFirst({ where: and(eq(t.accountantLinks.accountantId, acc.id), eq(t.accountantLinks.businessId, q.businessId)) });
  if (!link) return { error: "none" as const };
  await db.update(t.questions).set({ status: "answered", answer: text.slice(0, 2000), answeredBy: acc.id, answeredAt: new Date() }).where(eq(t.questions.id, id));
  await audit(q.businessId, acc.id, "question.answered", { questionId: id }, { verification: "session" });
  const owner = await db.query.users.findFirst({ where: eq(t.users.id, q.userId) });
  if (owner) await notify(owner.id, [{ type: "text", text: tr(owner.lang, "ca_answer", { name: acc.name ?? "", question: q.question.slice(0, 200), answer: text.slice(0, 2000) }) }]);
  revalidatePath("/ca", "layout");
  return { ok: true as const };
}

export async function caPayout() { const acc = await requireAccountant(); await requestPayout(acc.id); revalidatePath("/ca", "layout"); }
export async function caSimulatePaid(id: string) { const acc = await requireAccountant(); await simulatePayout(acc.id, id); revalidatePath("/ca", "layout"); }

export async function logout() { await endSession(); redirect("/"); }
