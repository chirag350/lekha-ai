import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db, t } from "@/db";
import { currentPeriod } from "@/gst/period";
import { creditTotals } from "@/engine/flows/credit";
import { buildReturn, defaultPeriodFor } from "@/engine/flows/returns";

export type BillRow = Awaited<ReturnType<typeof billsFor>>[number];

export async function billsFor(businessId: string, opts: { limit?: number } = {}) {
  return db.select({ b: t.bills, check: t.creditChecks, dec: t.billDecisions })
    .from(t.bills)
    .leftJoin(t.creditChecks, eq(t.creditChecks.billId, t.bills.id))
    .leftJoin(t.billDecisions, eq(t.billDecisions.billId, t.bills.id))
    .where(and(eq(t.bills.businessId, businessId), inArray(t.bills.status, ["reading", "needs_info", "needs_confirm", "confirmed", "failed"])))
    .orderBy(desc(sql`coalesce(${t.bills.invoiceDate}, ${t.bills.createdAt}::date)`), desc(t.bills.createdAt))
    .limit(opts.limit ?? 500);
}

export async function homeData(businessId: string) {
  const biz = (await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) }))!;
  const period = currentPeriod();
  const retPeriod = defaultPeriodFor(biz);
  const [credit, ret, rows, eways] = await Promise.all([
    creditTotals(businessId, retPeriod),
    buildReturn(businessId, retPeriod),
    billsFor(businessId, { limit: 200 }),
    db.query.ewayBills.findMany({ where: and(eq(t.ewayBills.businessId, businessId), inArray(t.ewayBills.status, ["draft", "awaiting_vehicle", "ready"])) }),
  ]);
  const toConfirm = rows.filter((r) => r.b.status === "needs_confirm" || r.b.status === "needs_info");
  const toDecide = rows.filter((r) => r.b.status === "confirmed" && r.dec && !r.dec.decision && r.dec.recommendation !== "accept");
  return { period, retPeriod, credit, ret, recent: rows.slice(0, 6), toConfirm, toDecide, eways };
}
