import { and, eq } from "drizzle-orm";
import { db, t } from "@/db";
import { toPaise } from "@/gst/money";
import { normalizeGstin } from "@/gst/gstin";
import { audit, type Ctx } from "../ctx";
import { money, monthName } from "../i18n";
import { creditOf, recommend } from "./credit";

type Inv = { inum: string; dt?: string; val?: number; txval?: number; igst?: number; cgst?: number; sgst?: number; cess?: number };
type G2B = { data?: { rtnprd?: string; docdata?: { b2b?: { ctin: string; trdnm?: string; inv?: Inv[] }[] } } };

const normInv = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/^0+/, "");
const isoFromDmy = (s?: string) => (s && /^\d{2}-\d{2}-\d{4}$/.test(s) ? `${s.slice(6)}-${s.slice(3, 5)}-${s.slice(0, 2)}` : null);

/** Parses a real GSTR-2B JSON (as downloaded from the GST portal) and updates every purchase bill's filing status. */
export async function importGstr2b(businessId: string, actorId: string, json: unknown) {
  const j = json as G2B;
  const rtn = j.data?.rtnprd;
  const b2b = j.data?.docdata?.b2b;
  if (!rtn || !/^\d{6}$/.test(rtn) || !Array.isArray(b2b)) return null;
  const period = `${rtn.slice(2)}-${rtn.slice(0, 2)}`;
  const entries = b2b.flatMap((s) => (s.inv ?? []).map((i) => ({
    supplierGstin: normalizeGstin(s.ctin) ?? s.ctin, supplierName: s.trdnm ?? null, invoiceNo: String(i.inum), invoiceDate: isoFromDmy(i.dt),
    taxablePaise: toPaise(i.txval), taxPaise: toPaise(i.igst) + toPaise(i.cgst) + toPaise(i.sgst) + toPaise(i.cess),
  })));
  const [up] = await db.insert(t.gstr2bUploads).values({ businessId, period, entries: entries.length, matched: 0 }).returning();
  if (entries.length) await db.insert(t.gstr2bEntries).values(entries.map((e) => ({ ...e, businessId, uploadId: up.id, period })));

  const bills = await db.query.bills.findMany({ where: and(eq(t.bills.businessId, businessId), eq(t.bills.kind, "purchase"), eq(t.bills.status, "confirmed")) });
  const keys = new Set(entries.map((e) => `${e.supplierGstin}|${normInv(e.invoiceNo)}`));
  let matched = 0, missing = 0, risk = 0;
  for (const b of bills) {
    const hit = !!b.partyGstin && !!b.invoiceNo && keys.has(`${b.partyGstin}|${normInv(b.invoiceNo)}`);
    if (!hit && b.period !== period) continue; // a 2B only tells us about its own period
    const status = hit ? "filed" : "not_filed";
    if (hit) matched++; else { missing++; risk += creditOf(b); }
    await db.insert(t.creditChecks).values({ billId: b.id, businessId, status, source: "gstr2b", creditPaise: creditOf(b), checkedAt: new Date(), checkedBy: actorId })
      .onConflictDoUpdate({ target: t.creditChecks.billId, set: { status, source: "gstr2b", checkedAt: new Date(), checkedBy: actorId } });
    const { rec, reason } = recommend(b, status);
    await db.insert(t.billDecisions).values({ billId: b.id, recommendation: rec, reasonCode: reason })
      .onConflictDoUpdate({ target: t.billDecisions.billId, set: { recommendation: rec, reasonCode: reason } });
  }
  await db.update(t.gstr2bUploads).set({ matched }).where(eq(t.gstr2bUploads.id, up.id));
  await audit(businessId, actorId, "gstr2b.imported", { period, entries: entries.length, matched, missing });
  return { period, entries: entries.length, matched, missing, risk };
}

export async function handleG2bFile(ctx: Ctx, bytes: Buffer) {
  let json: unknown;
  try { json = JSON.parse(bytes.toString("utf8")); } catch { ctx.sayKey("g2b_bad"); return; }
  const r = await importGstr2b(ctx.business!.id, ctx.user.id, json);
  await ctx.clearState();
  if (!r) { ctx.sayKey("g2b_bad"); return; }
  ctx.sayKey("g2b_result", { month: monthName(r.period, ctx.lang), entries: r.entries, matched: r.matched, missing: r.missing, risk: money(r.risk, ctx.lang) });
}
