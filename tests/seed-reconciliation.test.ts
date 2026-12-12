import { describe, it, expect, vi } from "vitest";

vi.hoisted(() => {
  process.env.SESSION_SECRET ??= "test-session-secret-123456";
  process.env.DATABASE_URL ??= "postgres://localhost:5432/test";
});

import { MANJUNATH_BILLS, MANJUNATH_ME } from "@/db/demo-seed";
import { buildVijayaSpecs, VIJAYA_ME } from "@/db/gauntlet-seed";
import { DEMO_PROFILES } from "@/db/compliance-seed";
import { checkBill } from "@/gst/billcheck";
import { classifyBlocked, blockedCredit } from "@/gst/blocked";
import { buildGstr3b, type ReturnBill } from "@/gst/returns";
import { plan } from "@/compliance/library";

const P = (r: number) => Math.round(r * 100);
const sumHeads = (h: { igst: number; cgst: number; sgst: number; cess: number }) => h.igst + h.cgst + h.sgst + h.cess;

describe("Seed reconciliation & statutory invariants", () => {
  it("Vijaya Precision Works: all 9 sales + eligible ITC + s.17(5) exclusion reconcile to the exact rupee", () => {
    const { month, challan, live } = buildVijayaSpecs("2026-11", "2026-09", "2026-12-10");
    // Only confirmed bills enter GSTR-3B (SG/4471 is faded -> needs_info; VPW/DC/014 is a delivery challan).
    const active = [...month, challan, live].filter((s) => !s.faded);

    const returnBills: ReturnBill[] = active.map((s, idx) => {
      const taxable = P(s.taxable);
      const tax = Math.round((taxable * s.rate) / 100);
      const supplierState = s.kind === "purchase" ? s.party.gstin?.slice(0, 2) : "29";
      const pos = s.kind === "sale" ? (s.party.gstin?.slice(0, 2) ?? "29") : "29";
      const inter = supplierState !== pos;
      const cgst = inter ? 0 : Math.floor(tax / 2);
      const sgst = inter ? 0 : tax - cgst;
      const igst = inter ? tax : 0;
      const items = [{ description: s.desc, hsn: s.hsn, qty: null, unit: null, ratePct: s.rate, taxablePaise: taxable }];
      const hits = s.kind === "purchase" ? classifyBlocked(items) : [];
      const blocked = hits.length ? blockedCredit({ items, taxPaise: tax }, hits) : 0;

      return {
        id: `vpw-${idx}`,
        kind: s.kind,
        docType: s.docType,
        partyGstin: s.party.gstin,
        partyName: s.party.name,
        invoiceNo: s.no,
        invoiceDate: s.date,
        placeOfSupply: pos,
        items,
        taxablePaise: taxable,
        cgstPaise: cgst,
        sgstPaise: sgst,
        igstPaise: igst,
        cessPaise: 0,
        totalPaise: taxable + tax,
        filing: s.filing ?? "not_checked",
        decision: null,
        blocked: false,
        blockedCreditPaise: blocked,
        reverseCharge: s.reverseCharge,
      };
    });

    const g3 = buildGstr3b(returnBills);

    // 1. All 9 active sales (VPW/201–VPW/209) included in summary.sales = ₹8,31,200 taxable, ₹1,49,616 tax, ₹9,80,816 gross
    const activeSales = returnBills.filter((b) => b.kind === "sale" && b.docType !== "DELIVERY_CHALLAN");
    expect(activeSales).toHaveLength(9);
    const sumSalesTaxable = activeSales.reduce((a, b) => a + b.taxablePaise, 0);
    const sumOutputTax = activeSales.reduce((a, b) => a + b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise, 0);
    expect(sumSalesTaxable).toBe(P(831200));
    expect(g3.outward.taxable).toBe(sumSalesTaxable);
    expect(sumOutputTax).toBe(P(149616));
    expect(sumHeads(g3.outward)).toBe(sumOutputTax);
    expect(sumSalesTaxable + sumOutputTax).toBe(P(980816));

    // 2. Section 17(5) Annapoorna Caterers (₹3,825) MUST NOT leak into safe_itc
    const lunchBill = returnBills.find((b) => b.invoiceNo === "AC/1187")!;
    expect(lunchBill.blockedCreditPaise).toBe(P(3825));
    expect(g3.itcBlocked.billIds).toContain(lunchBill.id);
    expect(sumHeads(g3.itcBlocked)).toBe(P(3825));
    expect(g3.itcAvailable.billIds).not.toContain(lunchBill.id);

    // 3. sum(eligible_filed_itc) === summary.safe_itc (₹52,524, never ₹56,349)
    const eligibleFiledItc = returnBills
      .filter((b) => b.kind === "purchase" && b.filing === "filed" && !b.blocked)
      .reduce((a, b) => a + (b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise - (b.blockedCreditPaise ?? 0)), 0);
    expect(eligibleFiledItc).toBe(P(52524));
    expect(sumHeads(g3.itcAvailable)).toBe(eligibleFiledItc);
    expect(sumHeads(g3.itcAvailable)).not.toBe(P(56349));

    // 4. output_tax - safe_itc === tax_to_pay (₹1,49,616 - ₹52,524 = ₹97,092)
    expect(sumOutputTax - eligibleFiledItc).toBe(g3.cashTotal);
    expect(g3.cashTotal).toBe(P(97092));

    // 5. Unfiled Hosur Castings (₹54,000) is in waiting
    expect(g3.waitingTotal).toBe(P(54000));
    expect(VIJAYA_ME).toMatch(/^29/);
  });

  it("Manjunath Hardware: sales, safe ITC, waiting ITC (₹14,292), and cash payable reconcile to the exact rupee", () => {
    const seenInv = new Map<string, string>();
    const returnBills: ReturnBill[] = MANJUNATH_BILLS.map((s, idx) => {
      const taxable = P(s.taxable);
      const tax = Math.round((taxable * s.rate) / 100);
      const inter = s.tax === "inter";
      const cgst = inter ? 0 : Math.floor(tax / 2);
      const sgst = inter ? 0 : tax - cgst;
      const igst = inter ? tax : 0;
      const total = s.total ? P(s.total) : taxable + tax;
      const item = { description: s.desc, hsn: s.hsn, qty: null, unit: null, ratePct: s.rate, taxablePaise: taxable };
      const pos = s.kind === "sale" ? (s.gstin ? s.gstin.slice(0, 2) : "29") : "29";
      const key = `${s.gstin}|${s.no}`;
      const issues = checkBill({
        kind: s.kind, businessGstin: MANJUNATH_ME, partyGstin: s.gstin,
        buyerGstinOnBill: s.kind === "purchase" ? s.buyerGstin ?? MANJUNATH_ME : null,
        invoiceNo: s.no, invoiceDate: s.date, placeOfSupply: pos, items: [item],
        taxablePaise: taxable, cgstPaise: cgst, sgstPaise: sgst, igstPaise: igst, cessPaise: 0, totalPaise: total,
      }, { today: "2026-12-01", duplicateOf: seenInv.get(key) ?? null });
      const id = `mh-${idx}`;
      seenInv.set(key, id);

      return {
        id,
        kind: s.kind,
        docType: s.kind === "sale" ? "SALE" : "PURCHASE",
        partyGstin: s.gstin,
        partyName: s.party,
        invoiceNo: s.no,
        invoiceDate: s.date,
        placeOfSupply: pos,
        items: [item],
        taxablePaise: taxable,
        cgstPaise: cgst,
        sgstPaise: sgst,
        igstPaise: igst,
        cessPaise: 0,
        totalPaise: total,
        filing: s.filing ?? "not_checked",
        decision: null,
        blocked: issues.some((i) => i.code === "not_your_gstin" || i.code === "credit_time_over" || i.code === "duplicate"),
        blockedCreditPaise: 0,
      };
    });

    const g3 = buildGstr3b(returnBills);
    const salesTaxable = returnBills.filter((b) => b.kind === "sale").reduce((a, b) => a + b.taxablePaise, 0);
    const outputTax = returnBills.filter((b) => b.kind === "sale").reduce((a, b) => a + b.cgstPaise + b.sgstPaise + b.igstPaise, 0);
    const eligibleFiledItc = returnBills
      .filter((b) => b.kind === "purchase" && b.filing === "filed" && !b.blocked)
      .reduce((a, b) => a + b.cgstPaise + b.sgstPaise + b.igstPaise, 0);
    const waitingItc = returnBills
      .filter((b) => b.kind === "purchase" && b.filing === "not_filed" && !b.blocked)
      .reduce((a, b) => a + b.cgstPaise + b.sgstPaise + b.igstPaise, 0);

    // Homepage ReturnDemo + CreditGuard must match to the exact rupee
    expect(salesTaxable).toBe(P(302300));
    expect(g3.outward.taxable).toBe(salesTaxable);
    expect(outputTax).toBe(P(53664));
    expect(sumHeads(g3.outward)).toBe(outputTax);
    expect(eligibleFiledItc).toBe(P(50967));
    expect(sumHeads(g3.itcAvailable)).toBe(eligibleFiledItc);
    // Deccan (₹9,720) + Raj Hardware (₹2,808) + Kaveri Steel (₹1,764) === ₹14,292 (never ₹14,328!)
    expect(waitingItc).toBe(P(14292));
    expect(g3.waitingTotal).toBe(P(14292));
    expect(outputTax - eligibleFiledItc).toBe(g3.cashTotal);
    expect(g3.cashTotal).toBe(P(2697));
  });

  it("Compliance calendars strictly match each demo business's staff count and licence profile", () => {
    const hw = plan({ p: DEMO_PROFILES.hardware, state: "29", freq: "MONTHLY" }, "2026-11-01", "2027-06-30").map((e) => e.item.code);
    // 10_19 staff (12 staff): ESI applies, PF does NOT! No food licence -> no FSSAI_D1!
    expect(hw).toContain("ESI");
    expect(hw).not.toContain("PF");
    expect(hw).not.toContain("FSSAI_D1");

    const ms = plan({ p: DEMO_PROFILES.machine_shop, state: "29", freq: "MONTHLY" }, "2026-11-01", "2027-06-30").map((e) => e.item.code);
    // 20_plus staff: both ESI and PF apply; company ROC items apply; no food licence -> no FSSAI_D1!
    expect(ms).toContain("ESI");
    expect(ms).toContain("PF");
    expect(ms).toContain("LIC_FACTORY");
    expect(ms).not.toContain("FSSAI_D1");

    const ct = plan({ p: DEMO_PROFILES.canteen, state: "29", freq: "MONTHLY" }, "2026-11-01", "2027-06-30").map((e) => e.item.code);
    // 10_19 staff canteen/mess: ESI applies, PF does NOT, annual FoSCoS fee applies, and Form D-1 does NOT (manufacturer/repacker/importer only)!
    expect(ct).toContain("ESI");
    expect(ct).not.toContain("PF");
    expect(ct).toContain("FSSAI_ANNUAL_FEE");
    expect(ct).not.toContain("FSSAI_D1");

    const mf = plan({ p: { ...DEMO_PROFILES.canteen, foodManufacturer: true }, state: "29", freq: "MONTHLY" }, "2026-11-01", "2027-06-30").map((e) => e.item.code);
    expect(mf).toContain("FSSAI_D1");
  });
});
