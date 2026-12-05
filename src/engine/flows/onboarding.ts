import { eq } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { db, t } from "@/db";
import type { Lang } from "@/db/schema";
import { checkGstin } from "@/gst/gstin";
import { audit, type Ctx } from "../ctx";
import { showMenu } from "../menus";
import { joinAsAccountant } from "./account";
import { whatsappOn } from "@/lib/links";
import { KEYWORDS } from "../i18n";

const refCode = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 6);

/** Every step of setup. While one is set, messages go to setup, even when consent and a business exist (after Start over). */
const SETUP = new Set(["lang", "role", "consent", "biz_name", "biz_gstin", "acc_name"]);

export const needsOnboarding = (ctx: Ctx) =>
  !ctx.user.consentAt || (ctx.user.role === "owner" && !ctx.business) || SETUP.has(ctx.state.step ?? "");

export async function startOnboarding(ctx: Ctx) {
  await ctx.setState({ ...keep(ctx), step: "lang" });
  ctx.buttons(ctx.t("lang_pick"), [
    { id: "lang:en", title: "English" }, { id: "lang:hi", title: "हिन्दी" }, { id: "lang:kn", title: "ಕನ್ನಡ" },
  ]);
}

/** Keeps referral / accountant-invite info across onboarding steps. */
const keep = (ctx: Ctx) => ({ ref: ctx.state.ref, accToken: ctx.state.accToken, pendingMedia: ctx.state.pendingMedia, pendingText: ctx.state.pendingText });

export async function onboarding(ctx: Ctx): Promise<void> {
  const inb = ctx.inbound!;
  const step = ctx.state.step;
  const btn = inb.kind === "button" ? inb.buttonId ?? "" : "";
  const typed = inb.kind === "text" ? (inb.text ?? "").trim() : "";

  // "Start over" (button, or typing cancel / restart) goes back to the language question from any later step.
  const restart = btn === "setup:restart" || (!!typed && (KEYWORDS.cancel.test(typed) || KEYWORDS.restart.test(typed)));
  if (restart && step && step !== "lang") return restartSetup(ctx);

  if (btn.startsWith("lang:")) {
    const lang = btn.slice(5) as Lang;
    [ctx.user] = await db.update(t.users).set({ lang }).where(eq(t.users.id, ctx.user.id)).returning();
    // Linking a Telegram chat to a WhatsApp account only makes sense while WhatsApp is on.
    if (ctx.channel === "telegram" && !ctx.user.phone && whatsappOn)
      ctx.push({ type: "contact_request", text: ctx.t("tg_link"), label: ctx.t("tg_link_btn") });
    return askRole(ctx);
  }
  if (inb.kind === "contact" && inb.contactPhone) return; // handled in index (linking)
  if (btn.startsWith("role:")) {
    const role = btn.slice(5) === "accountant" ? "accountant" : "owner";
    [ctx.user] = await db.update(t.users).set({ role }).where(eq(t.users.id, ctx.user.id)).returning();
    await ctx.setState({ ...keep(ctx), step: "consent" });
    ctx.buttons(ctx.t("consent"), [{ id: "consent:yes", title: ctx.t("consent_yes") }, { id: "consent:no", title: ctx.t("consent_no") }]);
    return;
  }
  if (btn === "consent:no") { await ctx.setState(keep(ctx)); ctx.sayKey("consent_declined"); return; }
  if (btn === "consent:yes") {
    [ctx.user] = await db.update(t.users).set({ consentAt: new Date() }).where(eq(t.users.id, ctx.user.id)).returning();
    await audit(null, ctx.user.id, "consent.given");
    if (ctx.user.role === "accountant") { await ctx.setState({ ...keep(ctx), step: "acc_name" }); ctx.sayKey("ask_your_name"); }
    else { await ctx.setState({ ...keep(ctx), step: "biz_name" }); ctx.sayKey("ask_biz_name"); }
    return;
  }

  // Names can't be skipped, and a typed "skip" must never become one: ask again.
  if (step === "biz_name" && KEYWORDS.skip.test(typed)) { ctx.sayKey("ask_biz_name"); return; }
  if (step === "acc_name" && KEYWORDS.skip.test(typed)) { ctx.sayKey("ask_your_name"); return; }
  if (step === "biz_name" && inb.kind === "text" && inb.text) {
    const name = inb.text.trim().slice(0, 120);
    // After "Start over" the business made the first time round is reused, so there is never a second one.
    if (ctx.business) {
      [ctx.business] = await db.update(t.businesses).set({ name }).where(eq(t.businesses.id, ctx.business.id)).returning();
      await audit(ctx.business.id, ctx.user.id, "business.renamed", { name });
    } else {
      const [biz] = await db.insert(t.businesses).values({ ownerId: ctx.user.id, name }).returning();
      ctx.business = biz;
      await audit(biz.id, ctx.user.id, "business.created", { name });
    }
    await ctx.setState({ ...keep(ctx), step: "biz_gstin" });
    ctx.buttons(ctx.t("ask_gstin"), [{ id: "gstin:skip", title: ctx.t("skip") }]);
    return;
  }
  if (step === "biz_gstin") {
    if (btn === "gstin:skip") return finishOwner(ctx);
    if (inb.kind === "text" && inb.text) {
      // GSTIN is optional here: skip finishes setup without one (it can be added later from the menu).
      if (KEYWORDS.skip.test(typed)) return finishOwner(ctx);
      const ok = await setBusinessGstin(ctx, inb.text);
      if (ok) return finishOwner(ctx);
      // Keep the way out on the error too, not only on the first question.
      const last = ctx.out.at(-1);
      if (last?.type === "text") ctx.out[ctx.out.length - 1] = { type: "buttons", text: last.text, buttons: [{ id: "gstin:skip", title: ctx.t("skip") }] };
      return;
    }
    if (inb.kind === "image" || inb.kind === "document") return; // certificate photo handled by files flow
  }
  if (step === "acc_name" && inb.kind === "text" && inb.text) {
    [ctx.user] = await db.update(t.users).set({ name: inb.text.trim().slice(0, 80), referralCode: refCode() })
      .where(eq(t.users.id, ctx.user.id)).returning();
    const accToken = ctx.state.accToken as string | undefined;
    await ctx.clearState();
    ctx.sayKey("onboarded_accountant", { name: ctx.user.name ?? "" });
    if (accToken) await joinAsAccountant(ctx, accToken);
    showMenu(ctx);
    return;
  }

  // Anything else during onboarding: repeat the current question.
  if (!step || step === "lang") return startOnboarding(ctx);
  if (step === "role") return askRole(ctx);
  if (step === "consent") { ctx.buttons(ctx.t("consent"), [{ id: "consent:yes", title: ctx.t("consent_yes") }, { id: "consent:no", title: ctx.t("consent_no") }]); return; }
  if (step === "biz_name") { ctx.sayKey("ask_biz_name"); return; }
  if (step === "biz_gstin") { ctx.buttons(ctx.t("ask_gstin"), [{ id: "gstin:skip", title: ctx.t("skip") }]); return; }
  if (step === "acc_name") { ctx.sayKey("ask_your_name"); return; }
  return startOnboarding(ctx);
}

/**
 * Back to the first question. Consent is cleared so it is given again (and logged); the business made during setup,
 * if any, is kept and renamed when they answer the name question again.
 */
export async function restartSetup(ctx: Ctx) {
  if (ctx.user.consentAt) [ctx.user] = await db.update(t.users).set({ consentAt: null }).where(eq(t.users.id, ctx.user.id)).returning();
  await audit(ctx.business?.id ?? null, ctx.user.id, "setup.restarted");
  ctx.sayKey("setup_restarted");
  return startOnboarding(ctx);
}

async function askRole(ctx: Ctx) {
  // An accountant invite link or a referral link already tells us the role.
  if (ctx.state.accToken || ctx.state.ref) {
    const role = ctx.state.accToken ? "accountant" : "owner";
    [ctx.user] = await db.update(t.users).set({ role }).where(eq(t.users.id, ctx.user.id)).returning();
    await ctx.setState({ ...keep(ctx), step: "consent" });
    ctx.buttons(ctx.t("consent"), [{ id: "consent:yes", title: ctx.t("consent_yes") }, { id: "consent:no", title: ctx.t("consent_no") }]);
    return;
  }
  await ctx.setState({ ...keep(ctx), step: "role" });
  ctx.buttons(ctx.t("role_pick"), [{ id: "role:owner", title: ctx.t("role_owner") }, { id: "role:accountant", title: ctx.t("role_accountant") }]);
}

/** Validates and saves the business GSTIN. Returns false (and explains) if it is wrong. */
export async function setBusinessGstin(ctx: Ctx, raw: string): Promise<boolean> {
  const g = checkGstin(raw);
  if (!g.ok) { ctx.sayKey("gstin_bad", { reason: ctx.t(`gstin_reason_${g.reason}`) }); return false; }
  [ctx.business] = await db.update(t.businesses).set({ gstin: g.gstin, stateCode: g.stateCode })
    .where(eq(t.businesses.id, ctx.business!.id)).returning();
  ctx.sayKey("gstin_ok", { gstin: g.gstin, state: g.state });
  return true;
}

export async function finishOwner(ctx: Ctx) {
  const ref = ctx.state.ref as string | undefined;
  await ctx.clearState();
  if (ref && ctx.business) {
    const acc = await db.query.users.findFirst({ where: eq(t.users.referralCode, ref) });
    if (acc && acc.role === "accountant") {
      await db.update(t.businesses).set({ referredBy: acc.id }).where(eq(t.businesses.id, ctx.business.id));
      await db.insert(t.accountantLinks).values({ accountantId: acc.id, businessId: ctx.business.id, via: "referral" }).onConflictDoNothing();
      await audit(ctx.business.id, ctx.user.id, "referral.joined", { accountantId: acc.id });
      ctx.sayKey("referred_by", { name: acc.name ?? "" });
    }
  }
  ctx.sayKey("onboarded_owner", { name: ctx.business?.name ?? "" });
  showMenu(ctx);
}
