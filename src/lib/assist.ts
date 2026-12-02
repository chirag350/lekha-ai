/**
 * JanAI Café assisted mode, server side: owner PIN checks (with lockout), the visit pass cookie, and the receipt
 * every owner gets on their own phone whenever an operator does something for them.
 */
import { cookies } from "next/headers";
import { and, eq, gt, sql } from "drizzle-orm";
import { db, t } from "@/db";
import { env } from "@/lib/env";
import { checkPin, signGrant, verifyGrant, type VisitGrant } from "@/lib/pin";
import { runAssisted } from "@/lib/assist-context";
import { audit } from "@/engine/ctx";
import { notify } from "@/engine/deliver";
import { tr, dateTime } from "@/engine/i18n";
import type { BotKey } from "@/engine/i18n";

const VISIT_COOKIE = "lekha_visit";
const VISIT_HOURS = 12;
const MAX_TRIES = 5, LOCK_MINUTES = 15;

export type Business = typeof t.businesses.$inferSelect;
export type User = typeof t.users.$inferSelect;
export type PinResult = { ok: true; biz: Business; owner: User; at: Date } | { ok: false; reason: "pin" | "locked" | "no_pin" | "none" };

/** Checks the owner's assisted PIN. Five wrong tries in 15 minutes lock that business for 15 minutes. */
export async function verifyOwnerPin(operatorId: string, businessId: string, pin: string): Promise<PinResult> {
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) });
  const owner = biz?.ownerId ? await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) }) : null;
  if (!biz || !owner) return { ok: false, reason: "none" };
  if (!biz.assistedPinHash) return { ok: false, reason: "no_pin" };
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(t.auditLog).where(and(eq(t.auditLog.businessId, businessId),
    eq(t.auditLog.action, "janai.pin_failed"), gt(t.auditLog.createdAt, new Date(Date.now() - LOCK_MINUTES * 60_000))));
  if (n >= MAX_TRIES) return { ok: false, reason: "locked" };
  if (!checkPin(pin, biz.assistedPinHash)) {
    await audit(businessId, operatorId, "janai.pin_failed", {}, { role: "janai_operator", verification: "none", onBehalfOf: owner.id });
    return { ok: false, reason: n + 1 >= MAX_TRIES ? "locked" : "pin" };
  }
  return { ok: true, biz, owner, at: new Date() };
}

/** Runs fn as "operator acting for this PIN-verified owner": every audit row inside is attributed that way. */
export function asOwner<T>(operatorId: string, r: { biz: Business; owner: User; at: Date }, fn: () => Promise<T>) {
  return runAssisted({ operatorId, ownerId: r.owner.id, businessId: r.biz.id, verifiedAt: r.at }, fn);
}

export async function startVisit(operatorId: string, businessId: string, pin: string): Promise<PinResult> {
  const r = await verifyOwnerPin(operatorId, businessId, pin);
  if (!r.ok) return r;
  const g: VisitGrant = { op: operatorId, biz: businessId, owner: r.owner.id, v: r.at.getTime(), exp: Date.now() + VISIT_HOURS * 3600_000 };
  (await cookies()).set(VISIT_COOKIE, signGrant(g, env.SESSION_SECRET), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: VISIT_HOURS * 3600,
  });
  await asOwner(operatorId, r, () => audit(businessId, operatorId, "janai.visit_started"));
  return r;
}

/** The current visit pass for this operator and business, if the owner verified within the last 12 hours. */
export async function currentVisit(operatorId: string, businessId: string) {
  const g = verifyGrant((await cookies()).get(VISIT_COOKIE)?.value, env.SESSION_SECRET);
  if (!g || g.op !== operatorId || g.biz !== businessId) return null;
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) });
  const owner = biz?.ownerId ? await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) }) : null;
  return biz && owner && owner.id === g.owner ? { biz, owner, at: new Date(g.v) } : null;
}

export async function endVisit() { (await cookies()).delete(VISIT_COOKIE); }

/** Receipt on the owner's own WhatsApp/Telegram (via the outbox, so it is retried and can switch channel). */
export async function receipt(owner: User, operator: { name: string | null }, what: BotKey, vars: Record<string, string | number> = {}) {
  const L = owner.lang;
  await notify(owner.id, [{ type: "text", text: tr(L, "janai_receipt", { cafe: operator.name ?? "JanAI Café", what: tr(L, what, vars), time: dateTime(new Date(), L) }) }]);
}
