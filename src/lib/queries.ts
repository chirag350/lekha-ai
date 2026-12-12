import { and, desc, eq, getTableColumns, inArray, sql } from "drizzle-orm";
import { db, t } from "@/db";
import { currentPeriod } from "@/gst/period";
import { expiryStage } from "@/gst/eway";
import { creditTotals } from "@/engine/flows/credit";
import { buildReturn, defaultPeriodFor } from "@/engine/flows/returns";

export type BillRow = Awaited<ReturnType<typeof billsFor>>[number];

const { embedding, ...billColumns } = getTableColumns(t.bills);
void embedding;

export async function billsFor(businessId: string, opts: { limit?: number } = {}) {
  return db.select({ b: billColumns, check: t.creditChecks, dec: t.billDecisions })
    .from(t.bills)
    .leftJoin(t.creditChecks, eq(t.creditChecks.billId, t.bills.id))
    .leftJoin(t.billDecisions, eq(t.billDecisions.billId, t.bills.id))
    .where(and(eq(t.bills.businessId, businessId), inArray(t.bills.status, ["reading", "needs_info", "needs_confirm", "confirmed", "failed"])))
    .orderBy(desc(sql`coalesce(${t.bills.invoiceDate}, ${t.bills.createdAt}::date)`), desc(t.bills.createdAt))
    .limit(opts.limit ?? 500);
}

export async function homeData(businessId: string, business?: typeof t.businesses.$inferSelect) {
  const biz = business ?? (await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) }))!;
  const period = currentPeriod();
  const retPeriod = defaultPeriodFor(biz);
  const [credit, ret, rows, allEways] = await Promise.all([
    creditTotals(businessId, retPeriod, biz.filingFrequency),
    buildReturn(businessId, retPeriod, biz),
    billsFor(businessId, { limit: 200 }),
    db.query.ewayBills.findMany({ where: eq(t.ewayBills.businessId, businessId) }),
  ]);
  const now = new Date();
  const eways = allEways.filter((e) =>
    e.status === "draft" || e.status === "awaiting_vehicle" || e.status === "ready" || e.status === "blocked"
    || (e.status === "generated" && !!e.validUntil && expiryStage(e.validUntil, now) !== "ok")
  );
  const toConfirm = rows.filter((r) => r.b.status === "needs_confirm" || r.b.status === "needs_info");
  const toDecide = rows.filter((r) => r.b.status === "confirmed" && r.dec && !r.dec.decision && r.dec.recommendation !== "accept");
  return { period, retPeriod, credit, ret, recent: rows.slice(0, 6), toConfirm, toDecide, eways };
}
