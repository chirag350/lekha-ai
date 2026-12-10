import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import type { Lang } from "@/db/schema";
import type { Inbound } from "@/channels/types";
import { whatsapp } from "@/channels/whatsapp";
import { telegram } from "@/channels/telegram";
import { runAgent } from "@/agents/run";
import { speechToText } from "@/voice/sarvam";
import { getFile } from "@/lib/storage";
import { Ctx, type State } from "./ctx";
import { deliver, showTyping } from "./deliver";
import { saved, stage } from "@/lib/progress";
import { KEYWORDS, suggestionFor } from "./i18n";
import { resolveUser, linkPhone } from "./users";
import { showMenu } from "./menus";
import { INPUT_STEPS, offerCancel } from "./cancel";
import { needsOnboarding, onboarding, startOnboarding, setBusinessGstin } from "./flows/onboarding";
import { handleFile, billButton, answerField, askNext } from "./flows/bills";
import { creditButton, showCredit, creditText } from "./flows/credit";
import { ewayButton, setDistance, showTrucks, extendFromText } from "./flows/eway";
import { returnButton, pinStep, showReturn, rcmAnswer, setFilingFrequency } from "./flows/returns";
import { searchBills } from "@/lib/billsearch";
import { money, dmy } from "./i18n";
import { answerQuestion } from "./flows/ask";
import { handleG2bFile } from "./flows/g2b";
import { saleFromText } from "./flows/sale";
import * as acc from "./flows/account";
import { showCompliance, showInbox, markComplianceDone } from "./flows/compliance";

/** Entry point for every message from every channel. */
export async function handleInbound(inb: Inbound) {
  const fresh = await db.insert(t.processedMessages).values({ id: inb.messageId }).onConflictDoNothing().returning();
  if (!fresh.length) return; // channel retried a message we already handled
  const typing = showTyping(inb);
  try { await respond(inb, typing.ping); } finally { typing.stop(); }
}

async function respond(inb: Inbound, stillTyping: () => void) {
  let user = await resolveUser(inb);
  if (inb.kind === "contact" && inb.contactPhone) {
    user = await linkPhone(user, inb.contactPhone);
  }
  saved(user.id, await db.insert(t.chatMessages).values({ userId: user.id, channel: inb.channel, direction: "in", createdAt: new Date(),
    body: { kind: inb.kind, text: inb.text ?? null, buttonId: inb.buttonId ?? null, media: inb.media ?? null } }).returning());
  [user] = await db.update(t.users).set({ lastChannel: inb.channel, lastInboundAt: new Date() }).where(eq(t.users.id, user.id)).returning();

  const business = (await db.query.businesses.findFirst({ where: eq(t.businesses.ownerId, user.id) })) ?? null;
  const conv = await db.query.conversations.findFirst({ where: eq(t.conversations.userId, user.id) });
  const ctx = new Ctx(user, business, inb.channel, inb, (conv?.state ?? {}) as State);
  const flush = async () => { const msgs = ctx.out; ctx.out = []; await deliver(ctx.user, ctx.channel, msgs); stillTyping(); };

  try {
    if (inb.kind === "audio" && inb.media) {
      ctx.viaVoice = true;
      stage("listening");
      try {
        const file = await fetchMedia(inb);
        const heard = await speechToText(file);
        inb.kind = "text"; inb.text = heard.text;
        ctx.sayKey("voice_heard", { text: heard.text });
        await flush(); // show what we heard before working on it
      } catch (e) { console.error("stt", e); ctx.sayKey("voice_fail"); }
    }
    if (inb.kind === "contact") {
      if (ctx.user.consentAt) { ctx.sayKey("tg_linked"); showMenu(ctx); }
      else if (!ctx.state.step || ctx.state.step === "lang") await startOnboarding(ctx);
    } else if (inb.kind !== "audio") await route(ctx, flush);
  } catch (e) {
    console.error("engine", e);
    ctx.sayKey("error");
  }
  if (!(await db.query.users.findFirst({ where: eq(t.users.id, ctx.user.id) }))) return; // user deleted their data
  offerCancel(ctx);
  const voice = ctx.user.voiceReplies === "always" || (ctx.user.voiceReplies === "mirror" && ctx.viaVoice);
  await deliver(ctx.user, ctx.channel, ctx.out, { voice });
}

/** Stop whatever Lekha was waiting for and go back to the menu. */
async function cancelInput(ctx: Ctx) {
  const waiting = INPUT_STEPS.has(ctx.state.step ?? "");
  await ctx.clearState();
  if (waiting) ctx.sayKey("input_cancelled");
  showMenu(ctx);
}

async function fetchMedia(inb: Inbound) {
  const m = inb.media!;
  if (m.channel === "whatsapp") return whatsapp.fetchMedia(m);
  if (m.channel === "telegram") return telegram.fetchMedia(m);
  return { bytes: await getFile(m.id), mime: m.mime ?? "application/octet-stream", filename: m.filename };
}

async function route(ctx: Ctx, flush: () => Promise<void>) {
  const inb = ctx.inbound!;
  const text = inb.kind === "text" ? (inb.text ?? "").trim() : "";

  // Deep links: web login codes, referral codes, accountant invites.
  if (inb.startParam?.startsWith("login_")) return acc.loginWithCode(ctx, inb.startParam.slice(6));
  if (inb.startParam?.startsWith("ref_") && !ctx.user.consentAt) { await ctx.setState({ ...ctx.state, ref: inb.startParam.slice(4) }); return startOnboarding(ctx); }
  if (inb.startParam?.startsWith("acc_")) {
    if (ctx.user.consentAt && ctx.user.role === "accountant") return acc.joinAsAccountant(ctx, inb.startParam.slice(4));
    await ctx.setState({ ...ctx.state, accToken: inb.startParam.slice(4) });
    return startOnboarding(ctx);
  }

  if (needsOnboarding(ctx)) {
    if ((inb.kind === "image" || inb.kind === "document") && ctx.state.step === "biz_gstin" && inb.media) {
      return handleFile(ctx, await fetchMedia(inb), flush);
    }
    // A bill sent before setup is finished is kept and read as soon as setup is done.
    if ((inb.kind === "image" || inb.kind === "document") && inb.media) await ctx.setState({ ...ctx.state, pendingMedia: inb.media });
    // So is a first question: it is answered after setup instead of being forgotten.
    // (Short replies like "yes" or "ok" are not questions.)
    const question = !ctx.user.consentAt && !inb.startParam && text.length >= 12 && ![KEYWORDS.menu, KEYWORDS.greeting, KEYWORDS.delete, KEYWORDS.cancel, KEYWORDS.restart, KEYWORDS.skip].some((k) => k.test(text));
    if (question) await ctx.setState({ ...ctx.state, pendingText: text });
    const pending = ctx.state.pendingMedia as Inbound["media"] | undefined;
    const asked = ctx.state.pendingText as string | undefined;
    await onboarding(ctx);
    if (pending && !needsOnboarding(ctx) && ctx.user.role === "owner" && ctx.business) {
      await flush();
      const file = await fetchMedia({ ...inb, media: pending });
      if (file.mime.includes("json")) return handleG2bFile(ctx, file.bytes);
      return handleFile(ctx, file, flush);
    }
    if (asked && !needsOnboarding(ctx)) {
      await flush();
      ctx.inbound = { ...inb, kind: "text", text: asked, buttonId: undefined, startParam: undefined };
      return route(ctx, flush);
    }
    return;
  }

  // Buttons
  if (inb.kind === "button" && inb.buttonId) {
    const [action, ...args] = inb.buttonId.split(":");
    return button(ctx, action, args, flush);
  }

  // Files
  if ((inb.kind === "image" || inb.kind === "document") && inb.media) {
    if (ctx.user.role === "accountant") { ctx.sayKey("only_owner"); return; }
    const file = await fetchMedia(inb);
    if (file.mime.includes("json") || inb.media.filename?.toLowerCase().endsWith(".json")) return handleG2bFile(ctx, file.bytes);
    if (!/^(image\/|application\/pdf)/.test(file.mime)) { ctx.sayKey("file_type_bad"); return; }
    return handleFile(ctx, file, flush);
  }

  if (!text) return;
  // Text while we are waiting for something specific.
  const step = ctx.state.step;
  if (KEYWORDS.menu.test(text)) { await ctx.clearState(); return showMenu(ctx); }
  if (KEYWORDS.cancel.test(text)) return cancelInput(ctx);
  // Erasing your data works even while Lekha is waiting for an answer.
  if (KEYWORDS.delete.test(text)) return acc.askDelete(ctx);
  // The chat promises these work at any moment, even halfway through a question.
  if (KEYWORDS.export.test(text)) return acc.exportData(ctx);
  if (KEYWORDS.logout.test(text)) return acc.logoutAll(ctx);
  const suggested = suggestionFor(text);
  if (suggested) return menuItem(ctx, suggested, flush);
  // A bill question answered with buttons, or a clear question of their own, doesn't trap the chat: it is routed below.
  const buttonField = step === "bill_field" && ["kind", "amount_includes_tax"].includes(ctx.state.field as string);
  if (step === "bill_field" && !buttonField && !text.endsWith("?")) return answerField(ctx, text);
  if (step === "set_pin" || step === "confirm_pin" || step === "enter_pin") return pinStep(ctx, text);
  if (step === "eway_ext_km") return extendFromText(ctx, text);
  if (step === "cn_partial" || step === "pay_amount" || step === "blocked_reason") return creditText(ctx, text);
  if (step === "eway_km") { const km = parseInt(text.replace(/\D/g, ""), 10); if (km > 0) return setDistance(ctx, ctx.state.billId as string, km); ctx.sayKey("ask_km"); return; }
  if (step === "ask") { await ctx.clearState(); return answerQuestion(ctx, text); }
  if (step === "sale") { await ctx.clearState(); return saleFromText(ctx, text, ctx.viaVoice ? "voice" : "text", flush); }
  if (step === "set_gstin") { if (await setBusinessGstin(ctx, text)) await ctx.clearState(); return; }
  if (step === "notice_wait" || step === "g2b_wait") await ctx.clearState();

  // Quick keywords (no AI needed)
  if (KEYWORDS.greeting.test(text) && text.length < 20) return showMenu(ctx);
  if (KEYWORDS.thanks.test(text)) return ctx.sayKey("thanks");
  if (KEYWORDS.web.test(text)) return acc.webLink(ctx, ctx.user.role === "accountant" ? "/ca" : "/app");
  if (KEYWORDS.return.test(text)) return menuItem(ctx, "return", flush);
  if (KEYWORDS.credit.test(text)) return menuItem(ctx, "credit", flush);
  if (KEYWORDS.trucks.test(text)) return menuItem(ctx, "trucks", flush);
  if (KEYWORDS.compliance.test(text)) return menuItem(ctx, "compliance", flush);
  if (KEYWORDS.inbox.test(text)) return menuItem(ctx, "inbox", flush);
  if (KEYWORDS.language.test(text)) return acc.pickLang(ctx);
  if (KEYWORDS.refer.test(text)) return acc.refer(ctx);
  if (KEYWORDS.earnings.test(text)) return acc.earnings(ctx);
  const find = text.match(KEYWORDS.find);
  if (find && ctx.business) return findBills(ctx, find[2]);

  // Everything else: the Router agent works out what they want.
  stage("understanding");
  let intent: string = "unknown", question: string | null = null;
  try {
    const r = await runAgent("router", { text, role: ctx.user.role, lang: ctx.lang }, { businessId: ctx.business?.id, userId: ctx.user.id, summary: text.slice(0, 80) });
    intent = r.intent; question = r.question;
  } catch { /* fall through to unknown */ }
  switch (intent) {
    case "create_sale": return ctx.user.role === "owner" ? saleFromText(ctx, text, ctx.viaVoice ? "voice" : "text", flush) : ctx.sayKey("only_owner");
    case "ask_rule": return answerQuestion(ctx, question ?? text);
    case "greeting": case "menu": case "help": return showMenu(ctx);
    case "thanks": return ctx.sayKey("thanks");
    case "send_bill": return ctx.sayKey("send_bill_help");
    case "credit": case "trucks": case "return": case "notice": case "refer": case "earnings": case "clients": case "upgrade": case "compliance": case "inbox":
      return menuItem(ctx, intent, flush);
    case "language": return acc.pickLang(ctx);
    case "voice_setting": return acc.voicePick(ctx);
    case "web_login": return acc.webLink(ctx, ctx.user.role === "accountant" ? "/ca" : "/app");
    case "add_accountant": return menuItem(ctx, "accountant", flush);
    case "delete_data": return acc.askDelete(ctx);
    case "export_data": return acc.exportData(ctx);
    case "find_bill": return ctx.business ? findBills(ctx, question ?? text) : ctx.sayKey("only_owner");
    default: return buttonField ? askNext(ctx, ctx.state.billId as string) : ctx.sayKey("unknown");
  }
}

/** Semantic search over the owner's saved bills. */
async function findBills(ctx: Ctx, query: string) {
  stage("searching");
  const hits = await searchBills(ctx.business!.id, query, 5);
  if (!hits.length) { ctx.sayKey("find_none", { q: query }); return; }
  ctx.say([ctx.t("find_title", { q: query }), ...hits.map((h) => `• ${h.partyName ?? "—"} · ${h.invoiceNo ?? ""} · ${dmy(h.invoiceDate)} · *${money(h.totalPaise, ctx.lang)}*`)].join("\n"));
}

async function menuItem(ctx: Ctx, item: string, flush: () => Promise<void>) {
  const owner = ctx.user.role === "owner";
  const needBiz = ["bill", "sale", "credit", "trucks", "return", "notice", "2b", "accountant", "gstin", "upgrade", "filing", "compliance", "inbox"];
  if (needBiz.includes(item) && (!owner || !ctx.business)) { ctx.sayKey("only_owner"); return; }
  switch (item) {
    case "bill": return ctx.sayKey("send_bill_help");
    case "sale": await ctx.setState({ step: "sale" }); return ctx.sayKey("sale_prompt");
    case "credit": return showCredit(ctx);
    case "trucks": return showTrucks(ctx);
    case "return": return showReturn(ctx);
    case "ask": await ctx.setState({ step: "ask" }); return ctx.sayKey("ask_prompt");
    case "notice": await ctx.setState({ step: "notice_wait" }); return ctx.sayKey("notice_prompt");
    case "2b": await ctx.setState({ step: "g2b_wait" }); return ctx.sayKey("g2b_prompt");
    case "web": return acc.webLink(ctx, owner ? "/app" : "/ca");
    case "compliance": return showCompliance(ctx);
    case "inbox": return showInbox(ctx);
    case "more": return showMenu(ctx, true);
    case "lang": return acc.pickLang(ctx);
    case "gstin": await ctx.setState({ step: "set_gstin" }); return ctx.sayKey("ask_gstin");
    case "accountant": return acc.accountantInvite(ctx);
    case "filing": return ctx.buttons(ctx.t("filing_pick", { now: ctx.t(ctx.business?.filingFrequency === "QRMP" ? "b_qrmp" : "b_monthly") }),
      [{ id: "filing:MONTHLY", title: ctx.t("b_monthly") }, { id: "filing:QRMP", title: ctx.t("b_qrmp") }]);
    case "voice": return acc.voicePick(ctx);
    case "export": return acc.exportData(ctx);
    case "delete": return acc.askDelete(ctx);
    case "upgrade": return acc.offerUpgrade(ctx);
    case "refer": return acc.refer(ctx);
    case "earnings": return acc.earnings(ctx);
    case "clients": return acc.clients(ctx);
  }
  void flush;
}

async function button(ctx: Ctx, action: string, args: string[], flush: () => Promise<void>) {
  switch (action) {
    case "menu": await ctx.clearState(); return menuItem(ctx, args[0], flush);
    case "cancel": return cancelInput(ctx);
    case "lang": return acc.setLang(ctx, args[0] as Lang);
    case "voice": return acc.setVoice(ctx, args[0] as "mirror" | "always" | "never");
    case "del": return args[0] === "yes" ? acc.deleteEverything(ctx) : ctx.sayKey("cancelled");
    case "upg": await acc.upgrade(ctx.business!.id, ctx.user.id); return ctx.sayKey("upgraded");
    case "ret_ok": case "ret_stop": case "ret_guide": await returnButton(ctx, action, args); return;
    case "km": case "eway_make": case "eway_later": case "eway_ext": case "eway_done": await ewayButton(ctx, action, args); return;
    case "dec": case "remind": case "rem_ok": case "filed": case "cnrev": case "paid": case "ppaid": case "blk_keep": case "blk_claim":
      await creditButton(ctx, action, args); return;
    case "rcm": if (ctx.business) await rcmAnswer(ctx, args[1], args[0] === "y"); return;
    case "filing": if (ctx.business && ctx.user.role === "owner") await setFilingFrequency(ctx, args[0] === "QRMP" ? "QRMP" : "MONTHLY"); return;
    case "bill_ok": case "bill_fix": case "bill_not": case "kind": case "fix": case "tax": await billButton(ctx, action, args); return;
    case "cmp_done": await markComplianceDone(ctx, args[0]); return;
    case "consent": case "role": case "gstin": return showMenu(ctx); // stale onboarding buttons
  }
  ctx.sayKey("unknown");
}
