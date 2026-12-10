/**
 * The one door to the government side: e-way bills, return filing, GSTR-2B recompute, notice replies.
 * Lekha cannot reach the real GST portal or NIC e-way bill system in a hackathon, so the only implementation is
 * the SIMULATED mock below. A licensed GSP/ASP connector can replace it by implementing GstPortal.
 *
 * The mock fetch only serves supplier records already labelled as demo evidence (ADR 0001).
 */
import { and, eq, gt, inArray, isNotNull, sql } from "drizzle-orm";
import { db, t } from "@/db";
import { extensionCheck, validUntil, type ExtensionResult } from "@/gst/eway";

import { SIM_BADGE } from "./badge";
export { SIM_BADGE };

type Gstr2bFetch =
  | { simulated: true; billIds: string[] }
  | { simulated: false; statement: unknown };

export interface GstPortal {
  readonly simulated: boolean;
  generateEwayBill(i: { distanceKm: number; odc: boolean; partBAt: Date | null; now: Date }): Promise<{ ref: string; generatedAt: Date; validUntil: Date | null }>;
  extendEwayBill(i: { generatedAt: Date; validUntil: Date; now: Date; remainingKm: number; odc: boolean }): Promise<ExtensionResult>;
  fileGstr1(i: { businessId: string; period: string }): Promise<{ ref: string; at: Date }>;
  fileGstr3b(i: { businessId: string; period: string }): Promise<{ ref: string; at: Date }>;
  fetchGstr2b(i: { businessId: string; period: string }): Promise<Gstr2bFetch>;
  recomputeGstr2b(i: { businessId: string; period: string }): Promise<{ ref: string; at: Date }>;
  replyNotice(i: { businessId: string; noticeType: string }): Promise<{ ref: string; at: Date }>;
}

/**
 * Live demo of failure recovery: the next N portal calls fail (shared through the database, so it works across
 * serverless instances). Set from /mock-portal (demo sessions) or `pnpm portal:fail [n]`.
 */
export async function setPortalFailures(n: number) {
  const value = Math.max(0, Math.min(5, Math.round(n)));
  await db.insert(t.demoFlags).values({ key: "portal_fail", value }).onConflictDoUpdate({ target: t.demoFlags.key, set: { value, updatedAt: new Date() } });
  return value;
}
export async function portalFailuresLeft() {
  return (await db.query.demoFlags.findFirst({ where: eq(t.demoFlags.key, "portal_fail") }))?.value ?? 0;
}
async function maybeFail() {
  const hit = await db.update(t.demoFlags).set({ value: sql`${t.demoFlags.value} - 1`, updatedAt: new Date() })
    .where(and(eq(t.demoFlags.key, "portal_fail"), gt(t.demoFlags.value, 0))).returning({ value: t.demoFlags.value });
  if (hit.length) throw new Error(`${SIM_BADGE}: injected failure (demo)`);
}

const ref = (prefix: string) => `SIM-${prefix}-${String(Date.now()).slice(-10)}${Math.floor(Math.random() * 90 + 10)}`;

export const mockPortal: GstPortal = {
  simulated: true,
  async generateEwayBill({ distanceKm, odc, partBAt, now }) {
    await maybeFail();
    // Validity runs from Part-B (vehicle) entry. Without Part-B (intra-state ≤ 50 km) there is no validity clock.
    return { ref: ref("EWB"), generatedAt: now, validUntil: partBAt ? validUntil(partBAt, distanceKm, odc) : null };
  },
  async extendEwayBill(i) { await maybeFail(); return extensionCheck(i); },
  async fileGstr1() { await maybeFail(); return { ref: ref("GSTR1"), at: new Date() }; },
  async fileGstr3b() { await maybeFail(); return { ref: ref("ARN"), at: new Date() }; },
  async fetchGstr2b({ businessId, period }) {
    const samples = await db.select({ billId: t.bills.id })
      .from(t.bills)
      .innerJoin(t.businesses, eq(t.businesses.id, t.bills.businessId))
      .innerJoin(t.creditChecks, eq(t.creditChecks.billId, t.bills.id))
      .where(and(
        eq(t.businesses.id, businessId), eq(t.businesses.isDemo, true),
        eq(t.bills.period, period), eq(t.bills.kind, "purchase"), eq(t.bills.status, "confirmed"),
        eq(t.bills.source, "demo"), isNotNull(t.bills.partyGstin), isNotNull(t.bills.invoiceNo),
        eq(t.creditChecks.businessId, businessId), eq(t.creditChecks.source, "demo"),
        inArray(t.creditChecks.status, ["filed", "not_filed"]),
      ));
    return { simulated: true, billIds: samples.map(({ billId }) => billId) };
  },
  async recomputeGstr2b() { await maybeFail(); return { ref: ref("2B"), at: new Date() }; },
  async replyNotice() { await maybeFail(); return { ref: ref("REPLY"), at: new Date() }; },
};

/** Swap point. */
export const portal: GstPortal = mockPortal;
