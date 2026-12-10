import { and, eq } from "drizzle-orm";
import JSZip from "jszip";
import { db, t, eraseWithAudit } from "@/db";
import type { Lang } from "@/db/schema";
import { env } from "@/lib/env";
import { putFile, getFile, deletePrefix } from "@/lib/storage";
import { makeToken, findLoginByCode } from "@/lib/tokens";
import { currentPeriod } from "@/gst/period";
import { audit, type Ctx } from "../ctx";
import { deliver } from "../deliver";

const PLUS_PRICE = 400_00;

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

/** Simulated Pro subscription. */
export async function upgrade(businessId: string, actorId: string) {
  await db.update(t.businesses).set({ plan: "plus" }).where(eq(t.businesses.id, businessId));
  await chargeMonth(businessId, currentPeriod());
  await audit(businessId, actorId, "plan.upgraded_simulated");
}

export async function chargeMonth(businessId: string, period: string) {
  await db.insert(t.subscriptions).values({ businessId, plan: "plus", pricePaise: PLUS_PRICE, period }).onConflictDoNothing();
}
