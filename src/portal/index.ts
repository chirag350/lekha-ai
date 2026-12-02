/**
 * The one door to the government side: e-way bills, return filing, GSTR-2B recompute, notice replies.
 * Lekha cannot reach the real GST portal or NIC e-way bill system in a hackathon, so the only implementation is
 * the SIMULATED mock below. A licensed GSP/ASP connector can replace it by implementing GstPortal.
 *
 * Supplier filing status is NOT part of this interface on purpose: it comes only from a real GSTR-2B upload,
 * a person's mark, or labelled demo data (ADR 0001). The mock never invents it.
 */
import { extensionCheck, validUntil, type ExtensionResult } from "@/gst/eway";

import { SIM_BADGE } from "./badge";
export { SIM_BADGE };

export interface GstPortal {
  readonly simulated: boolean;
  generateEwayBill(i: { distanceKm: number; odc: boolean; partBAt: Date | null; now: Date }): Promise<{ ref: string; generatedAt: Date; validUntil: Date | null }>;
  extendEwayBill(i: { generatedAt: Date; validUntil: Date; now: Date; remainingKm: number; odc: boolean }): Promise<ExtensionResult>;
  fileGstr1(i: { businessId: string; period: string }): Promise<{ ref: string; at: Date }>;
  fileGstr3b(i: { businessId: string; period: string }): Promise<{ ref: string; at: Date }>;
  recomputeGstr2b(i: { businessId: string; period: string }): Promise<{ ref: string; at: Date }>;
  replyNotice(i: { businessId: string; noticeType: string }): Promise<{ ref: string; at: Date }>;
}

/** Test/demo hook (step e): make the next N portal calls fail, to show retries and fallbacks live. */
let failNext = 0;
export function injectPortalFailures(n: number) { failNext = Math.max(0, n); }
function maybeFail() {
  if (failNext > 0) { failNext--; throw new Error(`${SIM_BADGE}: injected failure`); }
}

const ref = (prefix: string) => `SIM-${prefix}-${String(Date.now()).slice(-10)}${Math.floor(Math.random() * 90 + 10)}`;

export const mockPortal: GstPortal = {
  simulated: true,
  async generateEwayBill({ distanceKm, odc, partBAt, now }) {
    maybeFail();
    // Validity runs from Part-B (vehicle) entry. Without Part-B (intra-state ≤ 50 km) there is no validity clock.
    return { ref: ref("EWB"), generatedAt: now, validUntil: partBAt ? validUntil(partBAt, distanceKm, odc) : null };
  },
  async extendEwayBill(i) { maybeFail(); return extensionCheck(i); },
  async fileGstr1() { maybeFail(); return { ref: ref("GSTR1"), at: new Date() }; },
  async fileGstr3b() { maybeFail(); return { ref: ref("ARN"), at: new Date() }; },
  async recomputeGstr2b() { maybeFail(); return { ref: ref("2B"), at: new Date() }; },
  async replyNotice() { maybeFail(); return { ref: ref("REPLY"), at: new Date() }; },
};

/** Swap point. */
export const portal: GstPortal = mockPortal;
