import { and, eq, inArray, sql } from "drizzle-orm";
import JSZip from "jszip";
import QRCode from "qrcode";
import { db, t, eraseWithAudit } from "@/db";
import type { Lang } from "@/db/schema";
import { env } from "@/lib/env";
import { putFile, getFile, deletePrefix } from "@/lib/storage";
import { makeToken, findToken, findLoginByCode } from "@/lib/tokens";
import { currentPeriod } from "@/gst/period";
import { audit, type Ctx } from "../ctx";
import { money, monthName, tr } from "../i18n";
import { notify, deliver } from "../deliver";

const PLUS_PRICE = 399_00;

export async function setLang(ctx: Ctx, lang: Lang) {
  [ctx.user] = await db.update(t.users).set({ lang }).where(eq(t.users.id, ctx.user.id)).returning();
  ctx.sayKey("lang_changed");
}

export function pickLang(ctx: Ctx) {
  ctx.buttons(ctx.t("lang_pick"), [{ id: "lang:en", title: "English" }, { id: "lang:hi", title: "हिन्दी" }, { id: "lang:kn", title: "ಕನ್ನಡ" }]);
}

export async function webLink(ctx: Ctx, next = "/app") {
  const token = await makeToken("web_login", { minutes: 15, userId: ctx.user.id });
  ctx.push({ type: "link", text: ctx.t("web_link"), url: `${env.APP_URL}/auth/magic?t=${token}&next=${encodeURIComponent(next)}`, label: ctx.t("web_open") });
}

/** The login page showed "LOGIN 1234"; the user sent it from their phone, so we approve that browser. */
export async function loginWithCode(ctx: Ctx, code: string) {
  const tok = await findLoginByCode(code);
  if (!tok) { ctx.sayKey("login_bad"); return; }
  await db.update(t.tokens).set({ userId: ctx.user.id }).where(eq(t.tokens.token, tok.token));
  await audit(ctx.business?.id ?? null, ctx.user.id, "web.login_approved");
  ctx.sayKey(ctx.user.consentAt ? "login_ok" : "login_need_setup");
}

export async function logoutAll(ctx: Ctx) {
  await db.delete(t.tokens).where(and(eq(t.tokens.userId, ctx.user.id), eq(t.tokens.kind, "web_session")));
  ctx.sayKey("logout_ok");
}

export async function accountantInvite(ctx: Ctx) {
  const token = await makeToken("accountant_link", { minutes: 7 * 24 * 60, businessId: ctx.business!.id, userId: ctx.user.id });
  ctx.push({ type: "link", text: ctx.t("accountant_link"), url: `${env.APP_URL}/join/${token}`, label: ctx.t("accountant_link_btn") });
}

export async function joinAsAccountant(ctx: Ctx, token: string) {
  const tok = await findToken("accountant_link", token);
  if (!tok?.businessId) { ctx.sayKey("acc_link_bad"); return; }
  if (ctx.user.role !== "accountant") [ctx.user] = await db.update(t.users).set({ role: "accountant" }).where(eq(t.users.id, ctx.user.id)).returning();
  await db.insert(t.accountantLinks).values({ accountantId: ctx.user.id, businessId: tok.businessId, via: "owner_invite" }).onConflictDoNothing();
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, tok.businessId) });
  await audit(tok.businessId, ctx.user.id, "accountant.linked");
  ctx.sayKey("acc_joined", { business: biz?.name ?? "" });
  if (biz?.ownerId) {
    const owner = await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) });
    if (owner) await notify(owner.id, [{ type: "text", text: tr(owner.lang, "accountant_linked_owner", { name: ctx.user.name ?? "" }) }]);
  }
}

export async function refer(ctx: Ctx) {
  if (ctx.user.role !== "accountant") { ctx.sayKey("only_accountant"); return; }
  const url = `${env.APP_URL}/r/${ctx.user.referralCode}`;
  const png = await QRCode.toBuffer(url, { margin: 2, width: 512, color: { dark: "#1d2340", light: "#fbf8f1" } });
  const key = `qr/${ctx.user.id}.png`;
  await putFile(key, png, "image/png");
  ctx.push({ type: "image", filePath: key, mime: "image/png", caption: url });
  ctx.push({ type: "link", text: ctx.t("refer"), url, label: ctx.t("refer_btn") });
}

export async function earningsOf(accountantId: string) {
  const rows = await db.select({ status: t.commissions.status, sum: sql<number>`coalesce(sum(${t.commissions.amountPaise}),0)::bigint` })
    .from(t.commissions).where(eq(t.commissions.accountantId, accountantId)).groupBy(t.commissions.status);
  const get = (s: string) => Number(rows.find((r) => r.status === s)?.sum ?? 0);
  const [{ joined }] = await db.select({ joined: sql<number>`count(*)::int` }).from(t.businesses).where(eq(t.businesses.referredBy, accountantId));
  return { joined, earned: get("earned"), pending: get("pending"), paid: get("paid") };
}

export async function earnings(ctx: Ctx) {
  if (ctx.user.role !== "accountant") { ctx.sayKey("only_accountant"); return; }
  const e = await earningsOf(ctx.user.id);
  ctx.sayKey("earnings", { joined: e.joined, earned: money(e.earned, ctx.lang), pending: money(e.pending, ctx.lang), paid: money(e.paid, ctx.lang) });
}

export async function clients(ctx: Ctx) {
  if (ctx.user.role !== "accountant") { ctx.sayKey("only_accountant"); return; }
  const rows = await db.select({ r: t.gstReturns, name: t.businesses.name })
    .from(t.gstReturns).innerJoin(t.businesses, eq(t.businesses.id, t.gstReturns.businessId))
    .innerJoin(t.accountantLinks, and(eq(t.accountantLinks.businessId, t.businesses.id), eq(t.accountantLinks.accountantId, ctx.user.id)))
    .where(eq(t.gstReturns.status, "draft")).limit(10);
  if (!rows.length) { ctx.sayKey("clients_none"); return; }
  ctx.push({ type: "list", text: ctx.t("clients_title"), button: ctx.t("b_approve"), sections: [{ title: ctx.t("m_clients"),
    rows: rows.map(({ r, name }) => ({ id: `ret_ok:${r.id}`, title: name.slice(0, 24), description: monthName(r.period, ctx.lang) })) }] });
}

export function voicePick(ctx: Ctx) {
  ctx.buttons(ctx.t("voice_pick"), [{ id: "voice:mirror", title: ctx.t("b_voice_mirror") }, { id: "voice:always", title: ctx.t("b_voice_always") }, { id: "voice:never", title: ctx.t("b_voice_never") }]);
}
export async function setVoice(ctx: Ctx, v: "mirror" | "always" | "never") {
  [ctx.user] = await db.update(t.users).set({ voiceReplies: v }).where(eq(t.users.id, ctx.user.id)).returning();
  ctx.sayKey("voice_saved");
}

export function askDelete(ctx: Ctx) {
  ctx.buttons(ctx.t("delete_confirm"), [{ id: "del:yes", title: ctx.t("b_delete_yes") }, { id: "del:no", title: ctx.t("b_cancel") }]);
}

/** Erases the business, its files and the user. The goodbye is sent first, because afterwards there is no one to send to. */
export async function deleteEverything(ctx: Ctx) {
  await deliver(ctx.user, ctx.channel, [{ type: "text", text: ctx.t("deleted") }]);
  const biz = ctx.business;
  if (biz) {
    await deletePrefix(`bills/${biz.id}`);
    await deletePrefix(`returns/${biz.id}`);
  }
  // The person's legal erasure: the only path allowed to remove audit rows (append-only trigger otherwise).
  await eraseWithAudit(async (tx) => {
    if (biz) await tx.delete(t.businesses).where(eq(t.businesses.id, biz.id));
    await tx.delete(t.users).where(eq(t.users.id, ctx.user.id));
  });
  await audit(null, null, "account.erased", {}, { role: "system" });
  ctx.out = [];
}

export async function exportData(ctx: Ctx) {
  const zip = new JSZip();
  zip.file("profile.json", JSON.stringify({ user: { ...ctx.user, pinHash: undefined }, business: ctx.business }, null, 2));
  if (ctx.business) {
    const bills = await db.query.bills.findMany({ where: eq(t.bills.businessId, ctx.business.id) });
    zip.file("bills.json", JSON.stringify(bills, null, 2));
    zip.file("returns.json", JSON.stringify(await db.query.gstReturns.findMany({ where: eq(t.gstReturns.businessId, ctx.business.id) }), null, 2));
    zip.file("suppliers-and-buyers.json", JSON.stringify(await db.query.parties.findMany({ where: eq(t.parties.businessId, ctx.business.id) }), null, 2));
    for (const b of bills) if (b.filePath) {
      try { zip.file(`files/${b.filePath.split("/").pop()}`, await getFile(b.filePath)); } catch { /* missing file */ }
    }
  }
  zip.file("messages.json", JSON.stringify(await db.query.chatMessages.findMany({ where: eq(t.chatMessages.userId, ctx.user.id) }), null, 2));
  const buf = await zip.generateAsync({ type: "nodebuffer" });
  const key = `exports/${ctx.user.id}/lekha-export.zip`;
  await putFile(key, buf, "application/zip");
  ctx.push({ type: "document", filePath: key, filename: "lekha-export.zip", mime: "application/zip", caption: ctx.t("export_ready") });
}

export function offerUpgrade(ctx: Ctx) {
  ctx.buttons(ctx.t("upgrade"), [{ id: "upg:yes", title: ctx.t("b_upgrade") }]);
}

/** Simulated Plus subscription. The referring accountant earns 20% of each paid month, for 12 months. */
export async function upgrade(businessId: string, actorId: string) {
  await db.update(t.businesses).set({ plan: "plus" }).where(eq(t.businesses.id, businessId));
  await chargeMonth(businessId, currentPeriod());
  await audit(businessId, actorId, "plan.upgraded_simulated");
}

export async function chargeMonth(businessId: string, period: string) {
  const [sub] = await db.insert(t.subscriptions).values({ businessId, plan: "plus", pricePaise: PLUS_PRICE, period }).onConflictDoNothing().returning();
  if (!sub) return;
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) });
  if (!biz?.referredBy) return;
  const [{ months }] = await db.select({ months: sql<number>`count(*)::int` }).from(t.commissions)
    .where(and(eq(t.commissions.businessId, businessId), eq(t.commissions.kind, "plan_share")));
  if (months >= 12) return;
  await db.insert(t.commissions).values({ accountantId: biz.referredBy, businessId, kind: "plan_share", period, amountPaise: Math.round(PLUS_PRICE * 0.2) }).onConflictDoNothing();
}

/** Accountant asks for a payout of everything earned. Marked paid by the simulated payout step. */
export async function requestPayout(accountantId: string) {
  const earned = await db.query.commissions.findMany({ where: and(eq(t.commissions.accountantId, accountantId), eq(t.commissions.status, "earned")) });
  const amount = earned.reduce((a, c) => a + c.amountPaise, 0);
  if (!amount) return null;
  await db.update(t.commissions).set({ status: "pending" }).where(inArray(t.commissions.id, earned.map((c) => c.id)));
  const [p] = await db.insert(t.payoutRequests).values({ accountantId, amountPaise: amount }).returning();
  return p;
}

export async function simulatePayout(accountantId: string, payoutId: string) {
  await db.update(t.payoutRequests).set({ status: "paid", simRef: `SIM-PAY-${String(Date.now()).slice(-8)}` })
    .where(and(eq(t.payoutRequests.id, payoutId), eq(t.payoutRequests.accountantId, accountantId)));
  await db.update(t.commissions).set({ status: "paid" }).where(and(eq(t.commissions.accountantId, accountantId), eq(t.commissions.status, "pending")));
}
