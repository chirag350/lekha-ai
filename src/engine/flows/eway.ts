import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { db, t } from "@/db";
import type { EwayStatus } from "@/db/schema";
import { runAgent } from "@/agents/run";
import { validityDays, needsEwayBill, partBRequired, baseDocCheck, expiryStage, lifeStage, EWB_MAX_LIFE_DAYS } from "@/gst/eway";
import { section129 } from "@/gst/penalty";
import { todayIST } from "@/gst/period";
import { waLink } from "@/channels/whatsapp";
import { env } from "@/lib/env";
import { makeToken } from "@/lib/tokens";
import { portal, SIM_BADGE } from "@/portal";
import { audit, type Ctx } from "../ctx";
import { money, dmy, dateTime } from "../i18n";
import type { Bill } from "./bills";
import { notify } from "../deliver";
import { tr } from "../i18n";
import type { Lang } from "@/db/schema";

export type Eway = typeof t.ewayBills.$inferSelect;
const taxOf = (b: Pick<Bill, "cgstPaise" | "sgstPaise" | "igstPaise" | "cessPaise">) => b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise;

/** Is this movement inter-state? From place of supply, else the buyer's GSTIN, against our own state. */
function interStateOf(b: Bill, ourState: string | null) {
  const to = b.placeOfSupply ?? b.partyGstin?.slice(0, 2) ?? null;
  return ourState && to ? to !== ourState : false;
}

/** Live s.129 exposure text for a consignment, from code (never the AI). */
export function exposureText(lang: Lang, b: Pick<Bill, "cgstPaise" | "sgstPaise" | "igstPaise" | "cessPaise" | "totalPaise">) {
  const p = section129({ taxPaise: taxOf(b), valuePaise: b.totalPaise });
  return tr(lang, "s129_exposure", { forward: money(p.ownerComesForward, lang), tax: money(taxOf(b), lang), absent: money(p.ownerAbsent, lang), clerical: money(p.clericalOnly, lang) });
}

/**
 * After a sale bill or delivery challan is confirmed: does the movement need an e-way bill, and can one be made?
 * Inter-state job work needs one at any value; otherwise sales above ₹50,000. Documents older than 180 days are blocked.
 */
export async function ewayCheck(ctx: Ctx, b: Bill) {
  const interState = interStateOf(b, ctx.business!.stateCode);
  const jobWork = b.docType === "DELIVERY_CHALLAN" && (b.extraction as { job_work?: boolean | null } | null)?.job_work === true;
  if (!needsEwayBill({ kind: "sale", totalPaise: b.totalPaise, interState, jobWork })) return;
  if (b.invoiceDate) {
    const age = baseDocCheck(b.invoiceDate, todayIST());
    if (!age.ok) {
      await db.insert(t.ewayBills).values({ businessId: b.businessId, billId: b.id, status: "blocked", interState, jobWork }).onConflictDoNothing();
      await audit(b.businessId, ctx.user.id, "eway.blocked_180_days", { billId: b.id, ageDays: age.ageDays });
      ctx.sayKey("eway_blocked_180", { no: b.invoiceNo ?? "", date: dmy(b.invoiceDate), days: age.ageDays });
      return;
    }
  }
  await db.insert(t.ewayBills).values({ businessId: b.businessId, billId: b.id, interState, jobWork }).onConflictDoNothing();
  ctx.buttons(ctx.t(jobWork ? "eway_needed_jobwork" : "eway_needed"), [
    { id: `km:200:${b.id}`, title: ctx.t("b_km_200") }, { id: `km:400:${b.id}`, title: ctx.t("b_km_400") }, { id: `km:type:${b.id}`, title: ctx.t("b_km_type") },
  ]);
}

export async function setDistance(ctx: Ctx, billId: string, km: number, odc = false) {
  const biz = ctx.business!;
  const b = await db.query.bills.findFirst({ where: and(eq(t.bills.id, billId), eq(t.bills.businessId, biz.id)) });
  if (!b) return;
  const cur = await db.query.ewayBills.findFirst({ where: eq(t.ewayBills.billId, billId) });
  if (cur?.status === "blocked" || cur?.status === "generated") return;
  await ctx.clearState();
  const interState = cur?.interState ?? interStateOf(b, biz.stateCode);
  // Intra-state up to 50 km: Part-A only, no vehicle needed, so no driver's link.
  if (!partBRequired({ interState, distanceKm: km })) {
    const [e] = await db.update(t.ewayBills).set({ distanceKm: km, odc, status: "ready" }).where(eq(t.ewayBills.billId, billId)).returning();
    ctx.buttons(ctx.t("eway_partb_exempt", { km }), [{ id: `eway_make:${e.id}`, title: ctx.t("b_create_eway") }]);
    await audit(biz.id, ctx.user.id, "eway.draft", { ewayId: e.id, km, partB: false });
    return;
  }
  const [e] = await db.update(t.ewayBills).set({ distanceKm: km, odc, status: "awaiting_vehicle" }).where(eq(t.ewayBills.billId, billId)).returning();
  const token = await makeToken("transporter", { minutes: 3 * 24 * 60, businessId: biz.id, refId: e.id });
  const link = `${env.APP_URL}/t/${token}`;
  let ownerMsg = "", transporterMsg = "";
  try {
    const out = await runAgent("truckShield", {
      lang: ctx.lang, business: biz.name, buyer: b.partyName, bill_no: b.invoiceNo, bill_date: dmy(b.invoiceDate), value: money(b.totalPaise, "en"),
      distance_km: km, validity_days: validityDays(km, odc), over_dimensional: odc, step: "waiting_for_vehicle_number",
    }, { businessId: biz.id, userId: ctx.user.id });
    ownerMsg = out.owner_message; transporterMsg = out.transporter_message.replace("{link}", link);
  } catch {
    transporterMsg = `Namaste! Please add the vehicle number for ${biz.name} bill ${b.invoiceNo ?? ""} here: ${link}\nनमस्ते! कृपया गाड़ी नंबर यहाँ डालें: ${link}`;
  }
  if (!transporterMsg.includes(link)) transporterMsg += `\n${link}`;
  if (ownerMsg) ctx.say(ownerMsg);
  ctx.sayKey("eway_validity_from_partb", { days: validityDays(km, odc) });
  ctx.push({ type: "link", text: ctx.t("eway_draft"), url: ctx.channel === "telegram"
    ? `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(transporterMsg)}` : waLink(transporterMsg), label: `🚚 ${ctx.t("transporter_link")}` });
  await audit(biz.id, ctx.user.id, "eway.draft", { ewayId: e.id, km, odc });
}

/** Called from the transporter page once a vehicle number is added. */
export async function vehicleAdded(ewayId: string) {
  const e = await db.query.ewayBills.findFirst({ where: eq(t.ewayBills.id, ewayId) });
  if (!e) return;
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, e.businessId) });
  const bill = await db.query.bills.findFirst({ where: eq(t.bills.id, e.billId) });
  const owner = biz?.ownerId ? await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) }) : null;
  if (!owner || !bill) return;
  const L = owner.lang;
  await notify(owner.id, [{ type: "buttons", text: tr(L, "vehicle_added", { vehicle: e.vehicleNo ?? "", no: bill.invoiceNo ?? "" }),
    buttons: [{ id: `eway_make:${e.id}`, title: tr(L, "b_create_eway") }, { id: `eway_later:${e.id}`, title: tr(L, "b_not_now") }] }]);
}

/** Generates the e-way bill through the portal connector. Validity starts at Part-B (vehicle) entry. */
export async function generateEway(e: Eway, actorId: string): Promise<{ ok: true; e: Eway } | { ok: false; reason: "need_vehicle" | "too_old" | "portal" }> {
  const bill = (await db.query.bills.findFirst({ where: eq(t.bills.id, e.billId) }))!;
  if (bill.invoiceDate && !baseDocCheck(bill.invoiceDate, todayIST()).ok) return { ok: false, reason: "too_old" };
  const needB = partBRequired({ interState: e.interState ?? false, distanceKm: e.distanceKm ?? 1 });
  if (needB && !e.vehicleNo) return { ok: false, reason: "need_vehicle" };
  const now = new Date();
  const partBAt = e.vehicleNo ? (e.partBAt ?? now) : null;
  let r;
  try { r = await portal.generateEwayBill({ distanceKm: e.distanceKm ?? 1, odc: e.odc, partBAt, now }); }
  catch (err) { console.error("portal eway", err); return { ok: false, reason: "portal" }; }
  const [done] = await db.update(t.ewayBills).set({ status: "generated" satisfies EwayStatus, simRef: r.ref, generatedAt: r.generatedAt, validUntil: r.validUntil, partBAt, alertStage: null })
    .where(eq(t.ewayBills.id, e.id)).returning();
  await audit(e.businessId, actorId, "eway.generated_simulated", { ewayId: e.id, ref: r.ref });
  return { ok: true, e: done };
}

export async function extendEway(e: Eway, remainingKm: number, actorId: string) {
  if (!e.generatedAt || !e.validUntil) return { ok: false as const, reason: "not_generated" as const };
  let r;
  try { r = await portal.extendEwayBill({ generatedAt: e.generatedAt, validUntil: e.validUntil, now: new Date(), remainingKm, odc: e.odc }); }
  catch (err) { console.error("portal extend", err); return { ok: false as const, reason: "portal" as const }; }
  if (!r.ok) return r;
  const [done] = await db.update(t.ewayBills).set({ validUntil: r.newValidUntil, extensionCount: e.extensionCount + 1, alertStage: null })
    .where(eq(t.ewayBills.id, e.id)).returning();
  await audit(e.businessId, actorId, "eway.extended_simulated", { ewayId: e.id, until: r.newValidUntil.toISOString(), capped: r.capped });
  return { ok: true as const, e: done, capped: r.capped, nearLifeCap: r.nearLifeCap };
}

export async function ewayButton(ctx: Ctx, action: string, args: string[]): Promise<boolean> {
  const biz = ctx.business;
  if (!biz) return false;
  if (action === "km") {
    if (args[0] === "type") { await ctx.setState({ step: "eway_km", billId: args[1] }); ctx.sayKey("ask_km"); return true; }
    await setDistance(ctx, args[1], Number(args[0]));
    return true;
  }
  const e = await db.query.ewayBills.findFirst({ where: and(eq(t.ewayBills.id, args[0]), eq(t.ewayBills.businessId, biz.id)) });
  if (!e) return true;
  if (action === "eway_later") { ctx.sayKey("cancelled"); return true; }
  if (action === "eway_done") {
    await db.update(t.ewayBills).set({ status: "delivered" }).where(eq(t.ewayBills.id, e.id));
    await audit(biz.id, ctx.user.id, "eway.delivered", { ewayId: e.id });
    ctx.sayKey("eway_delivered");
    return true;
  }
  if (action === "eway_ext") { await ctx.setState({ step: "eway_ext_km", ewayId: e.id }); ctx.sayKey("ask_km_left"); return true; }
  if (action === "eway_make") {
    if (e.status === "generated") { ctx.say(createdText(ctx, e)); return true; }
    const r = await generateEway(e, ctx.user.id);
    if (!r.ok) { ctx.sayKey(r.reason === "need_vehicle" ? "eway_sale_first" : r.reason === "too_old" ? "eway_blocked_short" : "portal_down"); return true; }
    ctx.say(createdText(ctx, r.e));
    return true;
  }
  return false;
}

/** Text answer: km still left, for an extension. */
export async function extendFromText(ctx: Ctx, text: string) {
  const km = parseInt(text.replace(/\D/g, ""), 10);
  if (!(km > 0)) { ctx.sayKey("ask_km_left"); return; }
  const e = await db.query.ewayBills.findFirst({ where: and(eq(t.ewayBills.id, ctx.state.ewayId as string), eq(t.ewayBills.businessId, ctx.business!.id)) });
  await ctx.clearState();
  if (!e) return;
  const r = await extendEway(e, km, ctx.user.id);
  if (!r.ok) { ctx.sayKey(r.reason === "too_early" ? "eway_ext_early" : r.reason === "life_cap" ? "eway_ext_cap" : r.reason === "portal" ? "portal_down" : "eway_ext_late"); return; }
  ctx.say(`${ctx.t("eway_extended", { ref: r.e.simRef ?? "", until: dateTime(r.e.validUntil!, ctx.lang) })}${r.capped ? `\n${ctx.t("eway_ext_capped")}` : ""}\n${SIM_BADGE}`);
}

function createdText(ctx: Ctx, e: Eway) {
  const until = e.validUntil ? ctx.t("eway_valid_until", { until: dateTime(e.validUntil, ctx.lang) }) : ctx.t("eway_no_partb");
  return `${ctx.t("eway_created", { ref: e.simRef ?? "", vehicle: e.vehicleNo ?? "—", until })}\n${SIM_BADGE}`;
}

export async function showTrucks(ctx: Ctx) {
  const rows = await db.select({ e: t.ewayBills, b: t.bills })
    .from(t.ewayBills).innerJoin(t.bills, eq(t.bills.id, t.ewayBills.billId))
    .where(and(eq(t.ewayBills.businessId, ctx.business!.id), inArray(t.ewayBills.status, ["draft", "awaiting_vehicle", "ready", "generated", "blocked"])))
    .orderBy(t.ewayBills.createdAt).limit(8);
  const live = rows.filter((r) => r.e.status !== "generated" || !r.e.validUntil || expiryStage(r.e.validUntil, new Date()) !== "expired");
  if (!live.length) { ctx.sayKey("eway_none"); return; }
  const lines = [ctx.t("eway_list_title"), ...live.map(({ e, b }) => {
    const head = `• ${b.invoiceNo ?? ""} → ${b.partyName ?? ""} · ${money(b.totalPaise, ctx.lang)}`;
    if (e.status === "blocked") return `${head}\n   ⛔ ${ctx.t("eway_blocked_short")}`;
    if (e.status !== "generated") return `${head}\n   ${e.vehicleNo ? `🚚 ${e.vehicleNo}` : "⏳ …"}`;
    const stage = e.validUntil ? expiryStage(e.validUntil, new Date()) : "ok";
    return `${head}\n   ✅ ${e.simRef} · ${e.vehicleNo ?? "—"} · ⏳ ${e.validUntil ? dateTime(e.validUntil, ctx.lang) : "—"}${stage !== "ok" ? " ⚠️" : ""}`;
  }), "", SIM_BADGE];
  ctx.say(lines.join("\n"));
}

/**
 * Scheduler: the 8-hour extension window (before and after expiry), expiry, and the day-355 warning before the
 * 360-day ceiling. Each alert carries the live s.129 detention exposure and goes once per stage.
 */
export async function ewayTick(now = new Date()) {
  const rows = await db.select({ e: t.ewayBills, b: t.bills, ownerId: t.businesses.ownerId })
    .from(t.ewayBills).innerJoin(t.bills, eq(t.bills.id, t.ewayBills.billId)).innerJoin(t.businesses, eq(t.businesses.id, t.ewayBills.businessId))
    .where(and(eq(t.ewayBills.status, "generated"), isNotNull(t.ewayBills.validUntil)));
  let sent = 0;
  for (const { e, b, ownerId } of rows) {
    if (!ownerId) continue;
    const stage = expiryStage(e.validUntil!, now);
    const life = e.generatedAt ? lifeStage(e.generatedAt, now) : "ok";
    const done = new Set((e.alertStage ?? "").split(",").filter(Boolean));
    const todo = stage !== "ok" && !done.has(stage) ? stage : life === "warn" && !done.has("life_warn") ? "life_warn" : null;
    if (!todo) continue;
    const owner = await db.query.users.findFirst({ where: eq(t.users.id, ownerId) });
    if (!owner) continue;
    const L = owner.lang;
    const head = todo === "life_warn"
      ? tr(L, "eway_life_warn", { ref: e.simRef ?? "", max: EWB_MAX_LIFE_DAYS })
      : tr(L, `eway_${todo}`, { ref: e.simRef ?? "", no: b.invoiceNo ?? "", until: dateTime(e.validUntil!, L) });
    const text = `${head}\n\n${exposureText(L, b)}\n${SIM_BADGE}`;
    if (todo === "expired") await notify(owner.id, [{ type: "text", text }]);
    else await notify(owner.id, [{ type: "buttons", text, buttons: [{ id: `eway_ext:${e.id}`, title: tr(L, "b_extend") }, { id: `eway_done:${e.id}`, title: tr(L, "b_delivered") }] }]);
    done.add(todo);
    await db.update(t.ewayBills).set({ alertStage: [...done].join(","), expiryAlertedAt: now }).where(eq(t.ewayBills.id, e.id));
    sent++;
  }
  return sent;
}
