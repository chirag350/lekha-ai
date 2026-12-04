"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { db, t } from "@/db";
import type { Lang } from "@/db/schema";
import type { Outbound } from "@/channels/types";
import { requireOperator } from "@/lib/guard";
import { hashPin, validPin } from "@/lib/pin";
import { makeToken } from "@/lib/tokens";
import { verifyOwnerPin, asOwner, startVisit, currentVisit, endVisit, receipt } from "@/lib/assist";
import { checkGstin } from "@/gst/gstin";
import { Ctx, audit } from "@/engine/ctx";
import { deliver, notify } from "@/engine/deliver";
import { tr, monthName } from "@/engine/i18n";
import { billButton, answerField } from "@/engine/flows/bills";
import { buildReturn, fileReturn } from "@/engine/flows/returns";
import { waLink } from "@/channels/whatsapp";

type Fail = { error: "pin" | "locked" | "no_pin" | "none" | "visit" | "consent" | "input" | "exists" | "code" };
const texts = (out: Outbound[]) => out.map((m) => ("text" in m ? m.text : "")).filter(Boolean);
export const normPhone = async (raw: string) => {
  const d = raw.replace(/\D/g, "");
  return d.length === 10 ? `91${d}` : d.length === 12 && d.startsWith("91") ? d : null;
};

/** New owner at the café (owner present). The owner types their own PIN on the operator's device. */
export async function onboardOwner(form: FormData): Promise<Fail | void> {
  const op = await requireOperator();
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  const bizName = String(form.get("biz") ?? "").trim().slice(0, 120);
  const phone = await normPhone(String(form.get("phone") ?? ""));
  const lang = (["en", "hi", "kn"].includes(String(form.get("lang"))) ? form.get("lang") : "en") as Lang;
  const pin = String(form.get("pin") ?? ""), pin2 = String(form.get("pin2") ?? "");
  const filingFrequency = form.get("filing") === "QRMP" ? "QRMP" as const : "MONTHLY" as const;
  const gRaw = String(form.get("gstin") ?? "").trim();
  const g = gRaw ? checkGstin(gRaw) : null;
  if (!name || !bizName || !phone || !validPin(pin) || pin !== pin2 || (g && !g.ok)) return { error: "input" };
  if (await db.query.users.findFirst({ where: eq(t.users.phone, phone) })) return { error: "exists" };
  const [owner] = await db.insert(t.users).values({ name, phone, lang, role: "owner" }).returning();
  const [biz] = await db.insert(t.businesses).values({ ownerId: owner.id, name: bizName, gstin: g?.ok ? g.gstin : null, stateCode: g?.ok ? g.stateCode : null,
    assistedPinHash: hashPin(pin), filingFrequency }).returning();
  await audit(biz.id, op.id, "janai.owner_onboarded", { phoneLast4: phone.slice(-4) }, { role: "janai_operator", verification: "owner_pin", onBehalfOf: owner.id, verifiedAt: new Date() });
  redirect(`/janai/${biz.id}`);
}

/** Existing owner without an assisted PIN: a one-time code goes to THEIR phone, proving they are the owner. */
export async function sendSetupCode(businessId: string): Promise<Fail | { ok: true }> {
  const op = await requireOperator();
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) });
  const owner = biz?.ownerId ? await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) }) : null;
  if (!biz || !owner) return { error: "none" };
  const code = String(100000 + Math.floor(Math.random() * 900000));
  await makeToken("janai_code", { minutes: 10, userId: op.id, businessId, code });
  await notify(owner.id, [{ type: "text", text: tr(owner.lang, "janai_code", { code, cafe: op.name ?? "JanAI Café" }) }]);
  await audit(businessId, op.id, "janai.setup_code_sent", {}, { role: "janai_operator", verification: "none", onBehalfOf: owner.id });
  return { ok: true };
}

export async function setOwnerPin(businessId: string, code: string, pin: string, pin2: string): Promise<Fail | { ok: true }> {
  const op = await requireOperator();
  if (!validPin(pin) || pin !== pin2) return { error: "input" };
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) });
  if (!biz?.ownerId) return { error: "none" };
  if (biz.assistedPinHash) return { error: "exists" };
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(t.auditLog).where(and(eq(t.auditLog.businessId, businessId),
    eq(t.auditLog.action, "janai.code_failed"), gt(t.auditLog.createdAt, new Date(Date.now() - 15 * 60_000))));
  if (n >= 5) return { error: "locked" };
  const tok = await db.query.tokens.findFirst({ where: and(eq(t.tokens.kind, "janai_code"), eq(t.tokens.businessId, businessId), eq(t.tokens.userId, op.id),
    eq(t.tokens.code, code.trim()), gt(t.tokens.expiresAt, new Date())), orderBy: desc(t.tokens.createdAt) });
  if (!tok || tok.usedAt) {
    await audit(businessId, op.id, "janai.code_failed", {}, { role: "janai_operator", verification: "none", onBehalfOf: biz.ownerId });
    return { error: "code" };
  }
  await db.update(t.tokens).set({ usedAt: new Date() }).where(eq(t.tokens.token, tok.token));
  await db.update(t.businesses).set({ assistedPinHash: hashPin(pin) }).where(eq(t.businesses.id, businessId));
  await audit(businessId, op.id, "janai.pin_set", {}, { role: "janai_operator", verification: "otp", onBehalfOf: biz.ownerId, verifiedAt: new Date() });
  revalidatePath(`/janai/${businessId}`);
  return { ok: true };
}

/** Plain-language consent, agreed by the owner entering their PIN. */
export async function giveConsent(businessId: string, pin: string): Promise<Fail | { ok: true }> {
  const op = await requireOperator();
  const r = await verifyOwnerPin(op.id, businessId, pin);
  if (!r.ok) return { error: r.reason };
  await asOwner(op.id, r, async () => {
    await db.update(t.businesses).set({ assistedConsentAt: new Date() }).where(eq(t.businesses.id, businessId));
    if (!r.owner.consentAt) await db.update(t.users).set({ consentAt: new Date() }).where(eq(t.users.id, r.owner.id));
    await audit(businessId, op.id, "janai.consent_given");
  });
  await receipt(r.owner, op, "janai_r_consent");
  revalidatePath(`/janai/${businessId}`);
  return { ok: true };
}

export async function startVisitAction(businessId: string, pin: string): Promise<Fail | { ok: true }> {
  const op = await requireOperator();
  const r = await startVisit(op.id, businessId, pin);
  if (!r.ok) return { error: r.reason };
  revalidatePath(`/janai/${businessId}`);
  return { ok: true };
}

export async function endVisitAction() { await requireOperator(); await endVisit(); redirect("/janai"); }

async function visitOrFail(businessId: string) {
  const op = await requireOperator();
  const v = await currentVisit(op.id, businessId);
  return { op, v };
}

/** Fill in a field Lekha couldn't read (from the bill in hand). Needs the current visit; confirming needs the PIN. */
export async function setBillField(businessId: string, billId: string, field: string, value: string): Promise<Fail | { ok: true; replies: string[] }> {
  const { op, v } = await visitOrFail(businessId);
  if (!v) return { error: "visit" };
  const bill = await db.query.bills.findFirst({ where: and(eq(t.bills.id, billId), eq(t.bills.businessId, businessId)) });
  if (!bill || bill.status === "confirmed") return { error: "none" };
  const ctx = new Ctx(v.owner, v.biz, "web", null, { step: "bill_field", billId, field });
  await asOwner(op.id, v, () => answerField(ctx, value.slice(0, 120)));
  await deliver(v.owner, "web", ctx.out);
  await receipt(v.owner, op, "janai_r_updated", { no: bill.invoiceNo ?? bill.partyName ?? "" });
  revalidatePath(`/janai/${businessId}`);
  return { ok: true, replies: texts(ctx.out) };
}

export async function confirmBillAssisted(businessId: string, billId: string, pin: string): Promise<Fail | { ok: true; replies: string[] }> {
  const op = await requireOperator();
  const r = await verifyOwnerPin(op.id, businessId, pin);
  if (!r.ok) return { error: r.reason };
  const bill = await db.query.bills.findFirst({ where: and(eq(t.bills.id, billId), eq(t.bills.businessId, businessId)) });
  if (!bill) return { error: "none" };
  const ctx = new Ctx(r.owner, r.biz, "web", null, {});
  await asOwner(op.id, r, () => billButton(ctx, "bill_ok", [billId]));
  await deliver(r.owner, "web", ctx.out);
  await receipt(r.owner, op, "janai_r_confirmed", { no: bill.invoiceNo ?? "", party: bill.partyName ?? "" });
  revalidatePath(`/janai/${businessId}`);
  return { ok: true, replies: texts(ctx.out) };
}

/** Approve a supplier reminder: the owner gets it on their phone, ready to forward. */
export async function sendReminderAssisted(businessId: string, reminderId: string, pin: string): Promise<Fail | { ok: true }> {
  const op = await requireOperator();
  const r = await verifyOwnerPin(op.id, businessId, pin);
  if (!r.ok) return { error: r.reason };
  const rem = await db.query.supplierReminders.findFirst({ where: and(eq(t.supplierReminders.id, reminderId), eq(t.supplierReminders.businessId, businessId)) });
  if (!rem) return { error: "none" };
  await asOwner(op.id, r, async () => {
    await db.update(t.supplierReminders).set({ status: "approved", approvedAt: new Date() }).where(eq(t.supplierReminders.id, rem.id));
    await audit(businessId, op.id, "reminder.approved", { reminderId: rem.id });
  });
  await notify(r.owner.id, [{ type: "link", text: tr(r.owner.lang, "janai_reminder_forward"), url: waLink(rem.text), label: tr(r.owner.lang, "reminder_open") }]);
  await receipt(r.owner, op, "janai_r_reminder");
  revalidatePath(`/janai/${businessId}`);
  return { ok: true };
}

/** Approve and file the month's return (simulated portal) with the owner's PIN. */
export async function approveReturnAssisted(businessId: string, period: string, pin: string): Promise<Fail | { ok: true; ref: string | null; queued: boolean }> {
  const op = await requireOperator();
  const r = await verifyOwnerPin(op.id, businessId, pin);
  if (!r.ok) return { error: r.reason };
  const ret = await buildReturn(businessId, period);
  if (!ret) return { error: "none" };
  const filed = await asOwner(op.id, r, () => fileReturn(ret.id, op.id, "pin"));
  const queued = filed?.status !== "filed";
  await receipt(r.owner, op, queued ? "janai_r_return_queued" : "janai_r_return", { month: monthName(period, r.owner.lang), ref: filed?.simRef ?? "" });
  revalidatePath(`/janai/${businessId}`);
  return { ok: true, ref: filed?.simRef ?? null, queued };
}
