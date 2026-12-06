import { describe, it, expect } from "vitest";
import { checkGstin, gstinCheckChar } from "@/gst/gstin";
import { checkBill, missingFields, type BillFacts } from "@/gst/billcheck";
import { needsEwayBill, validityDays, validUntil, normalizeVehicle, partBRequired, baseDocCheck, expiryStage, extensionCheck, lifeStage } from "@/gst/eway";
import { buildGstr3b, buildGstr1, setOff, gstr1PortalJson, gstr1Heads, type ReturnBill } from "@/gst/returns";
import { creditDeadline, returnDueDate, previousPeriod, creditDeadlineStatus, addDays, daysBetween } from "@/gst/period";
import { section129, interest18, CLERICAL_PENALTY_PAISE } from "@/gst/penalty";
import { rule37Status, rule37Alert, rule37Reversal } from "@/gst/payment";
import { gstr2bDate, deemedWarningDue, effectiveImsStatus, applyImsAction, creditNotePendingLapsesOn } from "@/gst/ims";
import { classifyBlocked, blockedCredit } from "@/gst/blocked";
import { noticeClock, reconcileNotice, creditGap, outwardGap } from "@/gst/notices";
import { preflight, salesFixRoute, rcmCandidates } from "@/gst/preflight";
import { formatINR, toPaise } from "@/gst/money";
import { portalBoxes, portalAmount } from "@/gst/portalguide";

describe("GSTIN", () => {
  it("accepts a known valid GSTIN", () => {
    const r = checkGstin("27AAPFU0939F1ZV");
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.state).toBe("Maharashtra"); expect(r.pan).toBe("AAPFU0939F"); }
  });
  it("rejects a wrong check digit in strict mode", () => {
    process.env.GSTIN_STRICT = "on";
    try { expect(checkGstin("27AAPFU0939F1ZA")).toEqual({ ok: false, reason: "checksum" }); } finally { delete process.env.GSTIN_STRICT; }
  });
  it("accepts a mock GSTIN with a made-up check character by default", () => expect(checkGstin("09SKYAI0926P0ZB").ok).toBe(true));
  it("rejects bad shape and state", () => {
    expect(checkGstin("1234")).toEqual({ ok: false, reason: "shape" });
    expect(checkGstin("28AAPFU0939F1Z" + gstinCheckChar("28AAPFU0939F1Z"))).toEqual({ ok: false, reason: "state" });
  });
  it("normalizes spaces and case", () => expect(checkGstin(" 27aapfu0939f1zv ").ok).toBe(true));
});

const g = (s: string) => s + gstinCheckChar(s);
const ME = g("29ABCDE1234F1Z"); // Karnataka
const SUP_KA = g("29PQRST5678K1Z");
const SUP_MH = g("27LMNOP4321Q1Z");

const base = (o: Partial<BillFacts> = {}): BillFacts => ({
  kind: "purchase", businessGstin: ME, partyGstin: SUP_KA, invoiceNo: "A-1", invoiceDate: "2026-11-10", placeOfSupply: null,
  items: [{ description: "Cement", hsn: "2523", qty: 100, ratePct: 18, taxablePaise: 100000_00 }],
  taxablePaise: 100000_00, cgstPaise: 9000_00, sgstPaise: 9000_00, igstPaise: 0, cessPaise: 0, totalPaise: 118000_00, ...o,
});

describe("bill checks", () => {
  it("clean bill has no issues", () => expect(checkBill(base(), { today: "2026-12-01" })).toEqual([]));
  it("flags IGST on a same-state purchase", () =>
    expect(checkBill(base({ cgstPaise: 0, sgstPaise: 0, igstPaise: 18000_00 }), { today: "2026-12-01" }).map((i) => i.code)).toContain("wrong_tax_type"));
  it("flags CGST/SGST on an other-state purchase", () =>
    expect(checkBill(base({ partyGstin: SUP_MH }), { today: "2026-12-01" }).map((i) => i.code)).toContain("wrong_tax_type"));
  it("flags totals that don't add up", () =>
    expect(checkBill(base({ totalPaise: 120000_00 }), { today: "2026-12-01" }).map((i) => i.code)).toContain("total_mismatch"));
  it("flags 12% after GST 2.0 but not before", () => {
    const it12 = [{ description: "x", ratePct: 12, taxablePaise: 100000_00 }];
    const after = base({ items: it12, cgstPaise: 6000_00, sgstPaise: 6000_00, totalPaise: 112000_00 });
    expect(checkBill(after, { today: "2026-12-01" }).map((i) => i.code)).toContain("unusual_rate");
    expect(checkBill({ ...after, invoiceDate: "2025-08-01" }, { today: "2025-09-01" }).map((i) => i.code)).not.toContain("unusual_rate");
  });
  it("flags a bad supplier GSTIN, a bill for another GSTIN, duplicates, and expired credit", () => {
    process.env.GSTIN_STRICT = "on";
    let codes: string[];
    try {
      codes = checkBill(base({ partyGstin: "29PQRST5678K1ZZ", buyerGstinOnBill: SUP_MH, invoiceDate: "2024-05-01" }),
        { today: "2026-12-01", duplicateOf: "x" }).map((i) => i.code);
    } finally { delete process.env.GSTIN_STRICT; }
    expect(codes).toEqual(expect.arrayContaining(["gstin_invalid", "not_your_gstin", "duplicate", "credit_time_over"]));
  });
  it("lists missing fields instead of guessing", () =>
    expect(missingFields(base({ invoiceNo: null, partyGstin: null, invoiceDate: null }))).toEqual(["invoiceDate", "invoiceNo", "partyGstin"]));
});

describe("e-way bill", () => {
  it("needed only for sales above ₹50,000", () => {
    expect(needsEwayBill({ kind: "sale", totalPaise: 50000_00 })).toBe(false);
    expect(needsEwayBill({ kind: "sale", totalPaise: 50000_01 })).toBe(true);
    expect(needsEwayBill({ kind: "purchase", totalPaise: 900000_00 })).toBe(false);
  });
  it("validity days", () => {
    expect(validityDays(10)).toBe(1); expect(validityDays(200)).toBe(1); expect(validityDays(201)).toBe(2); expect(validityDays(650)).toBe(4);
  });
  it("valid until midnight IST of the following day", () => {
    const gen = new Date("2026-12-01T04:30:00Z"); // 10:00 IST
    expect(validUntil(gen, 150).toISOString()).toBe("2026-12-02T18:29:59.000Z");
    const late = new Date("2026-12-01T20:00:00Z"); // 01:30 IST on 2 Dec
    expect(validUntil(late, 150).toISOString()).toBe("2026-12-03T18:29:59.000Z");
  });
  it("vehicle numbers", () => {
    expect(normalizeVehicle("ka 01 ab 1234")).toBe("KA01AB1234");
    expect(normalizeVehicle("22 BH 1234 AA")).toBe("22BH1234AA");
    expect(normalizeVehicle("hello")).toBeNull();
  });
});

describe("returns", () => {
  it("set-off uses IGST credit first, never CGST for SGST", () => {
    const r = setOff({ igst: 0, cgst: 100, sgst: 100, cess: 0 }, { igst: 50, cgst: 200, sgst: 0, cess: 0 });
    expect(r.cash).toEqual({ igst: 0, cgst: 0, sgst: 50, cess: 0 });
    expect(r.carryForward.cgst).toBe(100);
  });
  const sale = (id: string, o: Partial<ReturnBill> = {}): ReturnBill => ({ id, kind: "sale", partyGstin: null, partyName: null, invoiceNo: id,
    invoiceDate: "2026-11-05", placeOfSupply: "29", items: [{ description: "x", hsn: "2523", ratePct: 18, taxablePaise: 10000_00 }],
    taxablePaise: 10000_00, cgstPaise: 900_00, sgstPaise: 900_00, igstPaise: 0, cessPaise: 0, totalPaise: 11800_00, ...o });
  const buy = (id: string, o: Partial<ReturnBill> = {}): ReturnBill => ({ ...sale(id), kind: "purchase", partyGstin: SUP_KA,
    taxablePaise: 5000_00, cgstPaise: 450_00, sgstPaise: 450_00, totalPaise: 5900_00, filing: "filed", ...o });
  it("only filed, non-rejected purchase bills give credit; every number links to bills", () => {
    const r = buildGstr3b([sale("s1"), buy("p1"), buy("p2", { filing: "not_checked" }), buy("p3", { decision: "reject" })]);
    expect(r.outward.billIds).toEqual(["s1"]);
    expect(r.itcAvailable.billIds).toEqual(["p1"]);
    expect(r.itcWaiting.billIds).toEqual(["p2"]);
    expect(r.itcRejected.billIds).toEqual(["p3"]);
    expect(r.cashTotal).toBe(1800_00 - 900_00);
    expect(r.waitingTotal).toBe(900_00);
  });
  it("GSTR-1 splits B2B and B2C and builds portal JSON", () => {
    const g1 = buildGstr1([sale("s1"), sale("s2", { partyGstin: SUP_MH, cgstPaise: 0, sgstPaise: 0, igstPaise: 1800_00, placeOfSupply: "27" })], "29");
    expect(g1.b2b).toHaveLength(1);
    expect(g1.b2cs[0]).toMatchObject({ pos: "29", rate: 18, taxable: 10000_00 });
    const j = gstr1PortalJson(ME, "2026-11", g1);
    expect(j.fp).toBe("112026");
    expect(j.b2b[0].inv[0]).toMatchObject({ idt: "05-11-2026", val: 11800, pos: "27" });
  });
});

describe("dates and money", () => {
  it("credit deadline and due dates", () => {
    expect(creditDeadline("2026-03-15")).toBe("2026-11-30");
    expect(creditDeadline("2026-04-01")).toBe("2027-11-30");
    expect(returnDueDate("2026-12")).toBe("2027-01-20");
    expect(previousPeriod("2026-01")).toBe("2025-12");
  });
  it("Indian money format", () => {
    expect(formatINR(123456700)).toBe("₹12,34,567");
    expect(toPaise("₹1,234.50")).toBe(123450);
  });
});

describe("e-way bill 2025 rules", () => {
  it("inter-state job work needs an e-way bill at any value", () => {
    expect(needsEwayBill({ kind: null, totalPaise: 10000_00, jobWork: true, interState: true })).toBe(true);
    expect(needsEwayBill({ kind: null, totalPaise: 10000_00, jobWork: true, interState: false })).toBe(false);
  });
  it("Part-B not needed for intra-state moves up to 50 km", () => {
    expect(partBRequired({ interState: false, distanceKm: 50 })).toBe(false);
    expect(partBRequired({ interState: false, distanceKm: 51 })).toBe(true);
    expect(partBRequired({ interState: true, distanceKm: 10 })).toBe(true);
  });
  it("over-dimensional cargo gets 1 day per 20 km", () => {
    expect(validityDays(20, true)).toBe(1); expect(validityDays(21, true)).toBe(2); expect(validityDays(100, true)).toBe(5);
  });
  it("blocks base documents older than 180 days (advisory example: 5 Jul 2024 ok on 1 Jan 2025)", () => {
    expect(baseDocCheck("2024-07-05", "2025-01-01").ok).toBe(true);
    expect(baseDocCheck("2024-07-04", "2025-01-01").ok).toBe(false);
    expect(baseDocCheck("2026-05-26", "2026-12-02")).toMatchObject({ ok: false, ageDays: 190 });
  });
  const vu = new Date("2026-12-02T18:29:59Z"); // 23:59:59 IST, 2 Dec
  it("8-hour extension window", () => {
    expect(expiryStage(vu, new Date(vu.getTime() - 9 * 3600_000))).toBe("ok");
    expect(expiryStage(vu, new Date(vu.getTime() - 3600_000))).toBe("extend_now");
    expect(expiryStage(vu, new Date(vu.getTime() + 7 * 3600_000))).toBe("expired_can_extend");
    expect(expiryStage(vu, new Date(vu.getTime() + 9 * 3600_000))).toBe("expired");
  });
  it("extension: window, remaining distance, 360-day cap", () => {
    const gen = new Date("2026-12-01T04:30:00Z");
    expect(extensionCheck({ generatedAt: gen, validUntil: vu, now: new Date(vu.getTime() - 9 * 3600_000), remainingKm: 100 })).toEqual({ ok: false, reason: "too_early" });
    const r = extensionCheck({ generatedAt: gen, validUntil: vu, now: new Date(vu.getTime() - 3600_000), remainingKm: 300 });
    expect(r).toMatchObject({ ok: true, capped: false, nearLifeCap: false });
    if (r.ok) expect(r.newValidUntil.toISOString()).toBe("2026-12-04T18:29:59.000Z");
    const now = new Date(vu.getTime() - 3600_000);
    const old = new Date(now.getTime() - 359 * 86_400_000); // cap falls 1 day after "now"
    const c = extensionCheck({ generatedAt: old, validUntil: vu, now, remainingKm: 1000 });
    expect(c).toMatchObject({ ok: true, capped: true, nearLifeCap: true });
    if (c.ok) expect(c.newValidUntil.getTime()).toBe(old.getTime() + 360 * 86_400_000);
    const dead = new Date(gen.getTime() - 361 * 86_400_000);
    expect(extensionCheck({ generatedAt: dead, validUntil: vu, now: new Date(vu.getTime() - 3600_000), remainingKm: 10 })).toEqual({ ok: false, reason: "life_cap" });
  });
});

describe("e-way bill 360-day life", () => {
  it("warns from day 355, hard stop at day 360", () => {
    const gen = new Date("2026-01-01T04:30:00Z");
    const at = (d: number) => new Date(gen.getTime() + d * 86_400_000);
    expect(lifeStage(gen, at(354.9))).toBe("ok");
    expect(lifeStage(gen, at(355))).toBe("warn");
    expect(lifeStage(gen, at(359.9))).toBe("warn");
    expect(lifeStage(gen, at(360))).toBe("capped");
  });
});

describe("penalties and interest", () => {
  it("s.129: ₹90,000 tax → ₹1,80,000 when the owner comes forward", () => {
    const p = section129({ taxPaise: 90000_00, valuePaise: 500000_00 });
    expect(p.ownerComesForward).toBe(180000_00);
    expect(p.ownerAbsent).toBe(250000_00); // 50% of value beats 200% of tax
    expect(section129({ taxPaise: 90000_00, valuePaise: 200000_00 }).ownerAbsent).toBe(180000_00);
    expect(CLERICAL_PENALTY_PAISE).toBe(1000_00);
  });
  it("s.129 exempt goods are capped at ₹25,000", () => {
    expect(section129({ taxPaise: 0, valuePaise: 100000_00, exempt: true })).toMatchObject({ ownerComesForward: 2000_00, ownerAbsent: 5000_00 });
    expect(section129({ taxPaise: 0, valuePaise: 10000000_00, exempt: true })).toMatchObject({ ownerComesForward: 25000_00, ownerAbsent: 25000_00 });
  });
  it("18% simple interest by days", () => {
    expect(interest18(36500_00, "2026-01-01", "2026-01-11")).toBe(180_00);
    expect(interest18(36500_00, "2026-01-11", "2026-01-01")).toBe(0);
  });
});

describe("Rule 37: 180-day payment", () => {
  it("alerts at day 150, 170, 178, then overdue", () => {
    expect(rule37Alert(149, false)).toBeNull();
    expect(rule37Alert(150, false)).toBe(150);
    expect(rule37Alert(175, false)).toBe(170);
    expect(rule37Alert(180, false)).toBe(178);
    expect(rule37Alert(181, false)).toBe("overdue");
    expect(rule37Alert(200, true)).toBeNull();
  });
  it("reverses credit in proportion to what is unpaid, with interest from when it was used", () => {
    expect(rule37Reversal({ creditPaise: 18000_00, totalPaise: 118000_00, paidPaise: 59000_00 })).toBe(9000_00);
    const s = rule37Status({ invoiceDate: "2026-05-01", today: "2026-11-07", totalPaise: 118000_00, paidPaise: 0, creditPaise: 18000_00, creditUsedOn: "2026-06-20" });
    expect(s).toMatchObject({ deadline: "2026-10-28", alert: "overdue", reversalPaise: 18000_00 });
    expect(s.interestPaise).toBe(interest18(18000_00, "2026-06-20", "2026-11-07"));
  });
});

describe("IMS", () => {
  it("GSTR-2B on the 14th; warning just before; untouched becomes deemed accepted", () => {
    expect(gstr2bDate("2026-11")).toBe("2026-12-14");
    expect(gstr2bDate("2026-12")).toBe("2027-01-14");
    expect(deemedWarningDue("2026-11", "2026-12-11")).toBe(true);
    expect(deemedWarningDue("2026-11", "2026-12-14")).toBe(false);
    expect(effectiveImsStatus({ status: "PENDING_ACTION", docType: "invoice", period: "2026-11", today: "2026-12-13" })).toBe("PENDING_ACTION");
    expect(effectiveImsStatus({ status: "PENDING_ACTION", docType: "invoice", period: "2026-11", today: "2026-12-14" })).toBe("DEEMED_ACCEPTED");
  });
  it("credit notes may stay pending for one tax period only (from Oct 2025)", () => {
    expect(creditNotePendingLapsesOn("2026-11")).toBe("2027-01-14");
    expect(creditNotePendingLapsesOn("2025-09")).toBeNull();
    expect(effectiveImsStatus({ status: "PENDING", docType: "credit_note", period: "2026-11", today: "2027-01-14" })).toBe("DEEMED_ACCEPTED");
    expect(effectiveImsStatus({ status: "PENDING", docType: "invoice", period: "2026-11", today: "2027-05-01" })).toBe("PENDING");
    expect(applyImsAction({ action: "pending", docType: "credit_note", period: "2026-11", today: "2027-01-20", gstr3bFiled: false }))
      .toEqual({ ok: false, reason: "pending_not_allowed" });
  });
  it("accepting a credit note needs a reversal declaration", () => {
    const base = { action: "accept" as const, docType: "credit_note" as const, period: "2026-11", today: "2026-12-05", gstr3bFiled: false, creditNoteTaxPaise: 1800_00 };
    expect(applyImsAction(base)).toEqual({ ok: false, reason: "needs_reversal_declaration" });
    expect(applyImsAction({ ...base, reversal: { kind: "FULL" } })).toMatchObject({ ok: true, reversalPaise: 1800_00, recompute2b: false });
    expect(applyImsAction({ ...base, reversal: { kind: "PARTIAL", amountPaise: 500_00 } })).toMatchObject({ ok: true, reversalPaise: 500_00 });
    expect(applyImsAction({ ...base, reversal: { kind: "PARTIAL", amountPaise: 1800_00 } })).toEqual({ ok: false, reason: "partial_out_of_range" });
    expect(applyImsAction({ ...base, reversal: { kind: "NO_REVERSAL" } })).toMatchObject({ ok: true, reversalPaise: 0 });
  });
  it("rejecting a credit note tells the accountant; changes after the 14th recompute 2B; filed returns are locked", () => {
    expect(applyImsAction({ action: "reject", docType: "credit_note", period: "2026-11", today: "2026-12-15", gstr3bFiled: false }))
      .toMatchObject({ ok: true, status: "REJECTED", notifyAccountant: true, recompute2b: true });
    expect(applyImsAction({ action: "accept", docType: "invoice", period: "2026-11", today: "2026-12-15", gstr3bFiled: true }))
      .toEqual({ ok: false, reason: "return_filed" });
  });
});

describe("s.17(5) blocked credit", () => {
  it("flags catering, cars and car servicing with the law; leaves stock alone", () => {
    const hits = classifyBlocked([
      { description: "Outdoor catering for staff Diwali lunch", hsn: null },
      { description: "Cement OPC 53 grade", hsn: "2523" },
      { description: "Swift Dzire car servicing", hsn: null },
      { description: "Passenger car", hsn: "87032291" },
      { description: "Room stay", hsn: "9963" },
    ]);
    expect(hits.map((h) => [h.itemIndex, h.code, h.citation])).toEqual([
      [0, "FOOD_CATERING", "CGST Act s.17(5)(b)(i)"],
      [2, "VEHICLE_UPKEEP", "CGST Act s.17(5)(ab)"],
      [3, "MOTOR_VEHICLE", "CGST Act s.17(5)(a)"],
    ]);
  });
  it("blocked credit by item, and an override with a reason releases it", () => {
    const items = [
      { description: "Catering", hsn: "996334", ratePct: 18, taxablePaise: 10000_00 },
      { description: "Steel rods", hsn: "7214", ratePct: 18, taxablePaise: 40000_00 },
    ];
    const hits = classifyBlocked(items);
    expect(blockedCredit({ items, taxPaise: 9000_00 }, hits)).toBe(1800_00);
    expect(blockedCredit({ items, taxPaise: 9000_00 }, hits, [{ itemIndex: 0, reason: "ok", by: "u" }])).toBe(1800_00);
    expect(blockedCredit({ items, taxPaise: 9000_00 }, hits, [{ itemIndex: 0, reason: "We run a canteen and sell these meals", by: "u" }])).toBe(0);
  });
});

describe("notices", () => {
  it("7-day clock for DRC-01B/C, 30 days for ASMT-10; missing DRC-01C blocks GSTR-1", () => {
    const issued = "2026-12-01";
    const on = noticeClock("DRC-01C", issued, new Date("2026-12-03T04:30:00Z"));
    expect(on).toMatchObject({ dueOn: "2026-12-08", overdue: false, daysLeft: 5, gstr1Blocked: false });
    expect(noticeClock("DRC-01C", issued, new Date("2026-12-09T04:30:00Z"))).toMatchObject({ overdue: true, gstr1Blocked: true });
    expect(noticeClock("ASMT-10", issued, new Date("2026-12-09T04:30:00Z"))).toMatchObject({ dueOn: "2026-12-31", overdue: false, gstr1Blocked: false });
  });
  it("splits a gap into lawful reasons and the rest to pay with DRC-03", () => {
    const gap = creditGap({ gstr3bCreditPaise: 150000_00, gstr2bCreditPaise: 100000_00 });
    expect(gap).toBe(50000_00);
    expect(outwardGap({ gstr1TaxPaise: 10_00, gstr3bTaxPaise: 20_00 })).toBe(0);
    const r = reconcileNotice({ gapPaise: gap, explanations: [
      { kind: "rcm", amountPaise: 18000_00, billIds: ["b1"] },
      { kind: "rule37_reclaim", amountPaise: 12000_00, billIds: ["b2"] },
    ] });
    expect(r).toMatchObject({ explainedPaise: 30000_00, payViaDrc03Paise: 20000_00, overExplainedPaise: 0 });
    const over = reconcileNotice({ gapPaise: 1000_00, explanations: [{ kind: "timing", amountPaise: 1500_00, billIds: [] }] });
    expect(over).toMatchObject({ explainedPaise: 1000_00, payViaDrc03Paise: 0, overExplainedPaise: 500_00 });
  });
});

describe("return pre-flight", () => {
  const mk = (id: string, o: Partial<ReturnBill> = {}): ReturnBill => ({ id, kind: "sale", partyGstin: null, partyName: null, invoiceNo: id,
    invoiceDate: "2026-11-05", placeOfSupply: "29", items: [{ description: "Cement", hsn: "2523", ratePct: 18, taxablePaise: 10000_00 }],
    taxablePaise: 10000_00, cgstPaise: 900_00, sgstPaise: 900_00, igstPaise: 0, cessPaise: 0, totalPaise: 11800_00, ...o });
  it("passes when register, GSTR-1 and GSTR-3B agree", () => {
    const sales = [mk("s1"), mk("s2", { partyGstin: SUP_MH, placeOfSupply: "27", cgstPaise: 0, sgstPaise: 0, igstPaise: 1800_00 })];
    const g1 = buildGstr1(sales, "29");
    const g3 = buildGstr3b(sales);
    expect(preflight({ businessStateCode: "29", sales, purchases: [], gstr1: g1, gstr3bOutward: g3.outward })).toEqual({ ok: true, issues: [] });
  });
  it("catches a mismatch, a wrong tax split, missing B2B HSN and asks about reverse charge", () => {
    const sales = [mk("s1", { partyGstin: SUP_KA, items: [{ description: "Cement", hsn: null, ratePct: 18, taxablePaise: 10000_00 }] }),
      mk("s2", { placeOfSupply: "27" })];
    const g1 = buildGstr1(sales, "29");
    const purchases = [mk("p1", { kind: "purchase", items: [{ description: "Lorry hire Hubli to Pune", hsn: null, ratePct: 5, taxablePaise: 8000_00 }] })];
    const r = preflight({ businessStateCode: "29", sales, purchases, gstr1: g1, gstr3bOutward: { igst: 0, cgst: 0, sgst: 0, cess: 0 } });
    expect(r.issues.map((i) => i.code)).toEqual(["gstr1_vs_gstr3b", "pos_split", "b2b_hsn_missing", "rcm_check"]);
    expect(preflight({ businessStateCode: "29", sales: [], purchases, gstr1: buildGstr1([], "29"), gstr3bOutward: { igst: 0, cgst: 0, sgst: 0, cess: 0 }, rcmAnswered: ["p1"] }).ok).toBe(true);
    expect(rcmCandidates(purchases)).toEqual(["p1"]);
  });
  it("after GSTR-1 is filed, sales fixes go through GSTR-1A (from July 2025)", () => {
    expect(salesFixRoute({ period: "2026-11", gstr1Filed: false, gstr3bFiled: false })).toBe("edit_gstr1");
    expect(salesFixRoute({ period: "2026-11", gstr1Filed: true, gstr3bFiled: false })).toBe("gstr1a");
    expect(salesFixRoute({ period: "2025-06", gstr1Filed: true, gstr3bFiled: false })).toBe("edit_gstr3b");
    expect(salesFixRoute({ period: "2026-11", gstr1Filed: true, gstr3bFiled: true })).toBe("amend_next_gstr1");
  });
});

describe("s.16(4) credit deadline", () => {
  it("warns when close, and uses the annual return date when that is earlier", () => {
    expect(creditDeadlineStatus("2025-06-10", "2026-09-01")).toMatchObject({ deadline: "2026-11-30", level: "ok" });
    expect(creditDeadlineStatus("2025-06-10", "2026-11-01")).toMatchObject({ daysLeft: 29, level: "soon" });
    expect(creditDeadlineStatus("2025-06-10", "2026-12-01").level).toBe("over");
    expect(creditDeadlineStatus("2025-06-10", "2026-10-01", { annualReturnFiledOn: "2026-10-15" })).toMatchObject({ deadline: "2026-10-15", level: "soon" });
  });
  it("date helpers", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(daysBetween("2026-01-01", "2026-12-31")).toBe(364);
  });
});

describe("returns: credit notes, blocked credit, reverse charge, reversals", () => {
  const sale = (id: string, o: Partial<ReturnBill> = {}): ReturnBill => ({ id, kind: "sale", partyGstin: null, partyName: null, invoiceNo: id,
    invoiceDate: "2026-11-05", placeOfSupply: "29", items: [{ description: "x", hsn: "2523", ratePct: 18, taxablePaise: 10000_00 }],
    taxablePaise: 10000_00, cgstPaise: 900_00, sgstPaise: 900_00, igstPaise: 0, cessPaise: 0, totalPaise: 11800_00, ...o });
  const buy = (id: string, o: Partial<ReturnBill> = {}): ReturnBill => ({ ...sale(id), kind: "purchase", partyGstin: SUP_KA,
    taxablePaise: 5000_00, cgstPaise: 450_00, sgstPaise: 450_00, totalPaise: 5900_00, filing: "filed", ...o });

  it("s.17(5) blocked part goes to 4D, the rest is credit", () => {
    const r = buildGstr3b([sale("s1"), buy("p1", { blockedCreditPaise: 300_00 })]);
    expect(r.itcBlocked.cgst + r.itcBlocked.sgst).toBe(300_00);
    expect(r.itcAvailable.cgst + r.itcAvailable.sgst).toBe(600_00);
    expect(r.cashTotal).toBe(1800_00 - 600_00);
    const all = buildGstr3b([sale("s1"), buy("p1", { blockedCreditPaise: 900_00 })]);
    expect(all.itcAvailable.billIds).toEqual([]);
    expect(all.cashTotal).toBe(1800_00);
  });
  it("accepted supplier credit note reverses only the declared amount; a pending one does nothing", () => {
    const cn = buy("cn1", { docType: "CREDIT_NOTE", decision: "accept", reversalPaise: 450_00 });
    const r = buildGstr3b([sale("s1"), buy("p1"), cn]);
    expect(r.itcReversed.cgst + r.itcReversed.sgst).toBe(450_00);
    expect(r.netCredit.cgst + r.netCredit.sgst).toBe(900_00 - 450_00);
    expect(r.cashTotal).toBe(1800_00 - 450_00);
    expect(buildGstr3b([sale("s1"), buy("p1"), { ...cn, decision: "wait" }]).cashTotal).toBe(900_00);
  });
  it("our own credit note lowers sales; delivery challans are left out", () => {
    const r = buildGstr3b([sale("s1"), sale("cn", { docType: "CREDIT_NOTE", taxablePaise: 1000_00, cgstPaise: 90_00, sgstPaise: 90_00 }),
      sale("ch", { docType: "DELIVERY_CHALLAN" })]);
    expect(r.outward.taxable).toBe(9000_00);
    expect(r.cashTotal).toBe(1620_00);
  });
  it("reverse charge is paid in cash even when credit is available", () => {
    const gta = buy("gta", { reverseCharge: true, filing: "not_checked", cgstPaise: 125_00, sgstPaise: 125_00, taxablePaise: 5000_00 });
    const r = buildGstr3b([sale("s1"), gta]);
    expect(r.rcm.cgst + r.rcm.sgst).toBe(250_00);
    expect(r.itcAvailable.billIds).toEqual(["gta"]);
    // 1,800 sales tax − 250 RCM credit + 250 RCM paid in cash
    expect(r.cashTotal).toBe(1800_00 - 250_00 + 250_00);
  });
  it("extra reversals (Rule 37) cut the credit used", () => {
    const r = buildGstr3b([sale("s1"), buy("p1")], { reversals: [{ billId: "old", heads: { igst: 0, cgst: 200_00, sgst: 200_00, cess: 0 } }] });
    expect(r.itcReversed.billIds).toEqual(["old"]);
    expect(r.cashTotal).toBe(1800_00 - 900_00 + 400_00);
  });
  it("GSTR-1 lists credit notes to registered buyers in CDNR and nets them", () => {
    const g1 = buildGstr1([sale("s1", { partyGstin: SUP_KA }), sale("cn", { partyGstin: SUP_KA, docType: "CREDIT_NOTE", taxablePaise: 1000_00, cgstPaise: 90_00, sgstPaise: 90_00, totalPaise: 1180_00 })], "29");
    expect(g1.b2b.map((x) => x.billId)).toEqual(["s1"]);
    expect(g1.cdnr).toMatchObject([{ billId: "cn", note: "C", taxable: 1000_00 }]);
    expect(gstr1Heads(g1)).toEqual({ igst: 0, cgst: 810_00, sgst: 810_00, cess: 0 });
    expect(gstr1PortalJson(ME, "2026-11", g1).cdnr[0].nt[0]).toMatchObject({ ntty: "C", val: 1180 });
  });
  it("portal guide: 4A is gross credit, 4B takes back blocked and reversed, so 4A − 4B = net credit", () => {
    const gta = buy("gta", { reverseCharge: true, cgstPaise: 125_00, sgstPaise: 125_00, taxablePaise: 5000_00 });
    const r = buildGstr3b([sale("s1"), buy("p1", { blockedCreditPaise: 300_00 }), gta],
      { reversals: [{ billId: "old", heads: { igst: 0, cgst: 50_00, sgst: 50_00, cess: 0 } }] });
    const b = Object.fromEntries(portalBoxes(r).map((x) => [x.box, x]));
    expect(Object.keys(b)).toEqual(["3.1(a)", "3.1(d)", "4A(3)", "4A(5)", "4B(1)", "4B(2)"]);
    expect(b["3.1(a)"]).toMatchObject({ taxable: 10000_00, cgst: 900_00, sgst: 900_00 });
    expect(b["3.1(d)"]).toMatchObject({ taxable: 5000_00, cgst: 125_00 });
    expect(b["4A(3)"]).toMatchObject({ cgst: 125_00, sgst: 125_00 });
    expect(b["4A(5)"]).toMatchObject({ cgst: 450_00, sgst: 450_00 });
    expect(b["4B(1)"].cgst + b["4B(1)"].sgst).toBe(300_00);
    const net = (k: "cgst" | "sgst") => b["4A(3)"][k] + b["4A(5)"][k] - b["4B(1)"][k] - b["4B(2)"][k];
    expect(net("cgst")).toBe(r.netCredit.cgst);
    expect(net("sgst")).toBe(r.netCredit.sgst);
    expect(portalBoxes(buildGstr3b([sale("s1")])).map((x) => x.box)).toEqual(["3.1(a)", "4A(5)"]);
    expect(portalAmount(123456_78)).toBe("123456.78");
  });
});

describe("dated rule library", () => {
  it("cites every source the product relies on", async () => {
    const { RULES } = await import("@/gst/rules-data");
    const cited = RULES.map((r) => r.sourceName).join(" | ");
    for (const need of [/Section 16\(2\)/, /Section 16\(4\)/, /Section 17\(5\)/, /Section 34/, /Section 50\(1\) and 50\(3\)/, /Section 129/,
      /Rule 37/, /Rule 59\(6\)/, /Rule 88C/, /Rule 88D/, /Rule 138/, /Notification No\. 16\/2025-Central Tax/, /Circular No\. 64\/38\/2018-GST/,
      /Invoice Management System \(from 1 Oct 2024/, /GSTN Advisory dated 17 Oct 2025/, /7 Jun 2025/, /effective 1 Jan 2025/]) {
      expect(cited, String(need)).toMatch(need);
    }
  });
  it("every rule is dated, sourced and unique", async () => {
    const { RULES } = await import("@/gst/rules-data");
    expect(new Set(RULES.map((r) => r.code)).size).toBe(RULES.length);
    for (const r of RULES) { expect(r.effectiveFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/); expect(r.sourceUrl).toMatch(/^https:\/\//); expect(r.body.length).toBeGreaterThan(80); }
  });
});

describe("JanAI Café PIN and visit pass", () => {
  it("PINs are 4 or 6 digits, hashed, and checked in constant time", async () => {
    const { hashPin, checkPin, validPin } = await import("@/lib/pin");
    expect([validPin("1234"), validPin("123456"), validPin("12345"), validPin("12a4")]).toEqual([true, true, false, false]);
    const h = hashPin("2468");
    expect(h).not.toContain("2468");
    expect(checkPin("2468", h)).toBe(true);
    expect(checkPin("2469", h)).toBe(false);
    expect(checkPin("2468", null)).toBe(false);
  });
  it("visit pass is signed, bound to its values, and expires", async () => {
    const { signGrant, verifyGrant } = await import("@/lib/pin");
    const g = { op: "op1", biz: "b1", owner: "o1", v: 1_000, exp: 10_000 };
    const tok = signGrant(g, "secret-secret-123");
    expect(verifyGrant(tok, "secret-secret-123", 5_000)).toEqual(g);
    expect(verifyGrant(tok, "secret-secret-123", 10_001)).toBeNull();
    expect(verifyGrant(tok, "other-secret-xyz", 5_000)).toBeNull();
    const [body, s] = tok.split(".");
    const forged = Buffer.from(JSON.stringify({ ...g, biz: "b2" })).toString("base64url");
    expect(verifyGrant(`${forged}.${s}`, "secret-secret-123", 5_000)).toBeNull();
    expect(verifyGrant(`${body}.x`, "secret-secret-123", 5_000)).toBeNull();
  });
});

describe("QRMP (quarterly filers)", () => {
  it("quarters follow the Indian financial year", async () => {
    const q = await import("@/gst/qrmp");
    expect(q.quarterEnd("2026-11")).toBe("2026-12");
    expect(q.quarterMonths("2026-02")).toEqual(["2026-01", "2026-02", "2026-03"]);
    expect(q.quarterLabel("2026-11")).toBe("Q3 2026-27");
    expect(q.quarterLabel("2027-02")).toBe("Q4 2026-27");
    expect(q.returnMonths("2026-11", "MONTHLY")).toEqual(["2026-11"]);
  });
  it("due dates: monthly 11th/20th; QRMP IFF 13th + PMT-06 25th in months 1–2, GSTR-1 13th + GSTR-3B 22nd/24th after the quarter", async () => {
    const q = await import("@/gst/qrmp");
    expect(q.dueDatesFor("2026-11", "MONTHLY", "29")).toEqual([{ kind: "GSTR1", due: "2026-12-11" }, { kind: "GSTR3B", due: "2026-12-20" }]);
    expect(q.dueDatesFor("2026-10", "QRMP", "29")).toEqual([{ kind: "IFF", due: "2026-11-13", optional: true }, { kind: "PMT06", due: "2026-11-25" }]);
    expect(q.dueDatesFor("2026-12", "QRMP", "29")).toEqual([{ kind: "GSTR1", due: "2027-01-13" }, { kind: "GSTR3B", due: "2027-01-22" }]);
    expect(q.returnDue("2026-11", "QRMP", "07")).toBe("2027-01-24"); // Delhi: 24th
    expect(q.returnDue("2026-11", "QRMP", "38")).toBe("2027-01-24"); // Ladakh: 24th
  });
  it("IMS for QRMP: deemed acceptance and the credit-note pending limit run on the quarter", async () => {
    const { gstr2bDate, effectiveImsStatus, creditNotePendingLapsesOn } = await import("@/gst/ims");
    expect(gstr2bDate("2026-10", "QRMP")).toBe("2027-01-14");
    expect(effectiveImsStatus({ status: "PENDING_ACTION", docType: "invoice", period: "2026-10", today: "2026-11-20", freq: "QRMP" })).toBe("PENDING_ACTION");
    expect(effectiveImsStatus({ status: "PENDING_ACTION", docType: "invoice", period: "2026-10", today: "2027-01-14", freq: "QRMP" })).toBe("DEEMED_ACCEPTED");
    expect(creditNotePendingLapsesOn("2026-11", "QRMP")).toBe("2027-04-14");
    expect(creditNotePendingLapsesOn("2026-11")).toBe("2027-01-14");
  });
});

describe("Vendor Trust Score (evidence only)", () => {
  it("classifies invoices only from uploaded GSTR-2B data", async () => {
    const { classifyInvoice } = await import("@/gst/vendor");
    const base = { period: "2026-09", nextPeriod: "2026-10" };
    expect(classifyInvoice({ ...base, seenIn: ["2026-09"], uploaded: ["2026-09"] })).toBe("on_time");
    expect(classifyInvoice({ ...base, seenIn: ["2026-10"], uploaded: ["2026-09", "2026-10"] })).toBe("late");
    expect(classifyInvoice({ ...base, seenIn: [], uploaded: ["2026-09", "2026-10"] })).toBe("missing");
    expect(classifyInvoice({ ...base, seenIn: [], uploaded: ["2026-09"] })).toBeNull(); // can't tell yet
    expect(classifyInvoice({ ...base, seenIn: [], uploaded: [] })).toBeNull();
  });
  it("needs at least 3 records; GREEN / AMBER / RED by on-time rate and misses", async () => {
    const { trustScore } = await import("@/gst/vendor");
    expect(trustScore(["on_time", "on_time"]).level).toBe("INSUFFICIENT_DATA");
    expect(trustScore(Array(10).fill("on_time")).level).toBe("GREEN");
    expect(trustScore(["on_time", "on_time", "late"]).level).toBe("AMBER");
    expect(trustScore(["on_time", "missing", "missing", "on_time"]).level).toBe("RED");
    expect(trustScore(["late", "late", "on_time"]).level).toBe("RED");
    expect(trustScore([...Array(9).fill("on_time"), "missing"])).toMatchObject({ level: "AMBER", onTime: 9, missing: 1, total: 10 });
  });
});

describe("spreadsheet export", () => {
  it("writes a valid xlsx package and safe CSV", async () => {
    const JSZip = (await import("jszip")).default;
    const { xlsx, csv } = await import("@/lib/xlsx");
    const buf = await xlsx([{ name: "Sales Register", rows: [["Invoice", "Taxable"], ["A&B <1>", 1234.5], ["ಕನ್ನಡ ಬಿಲ್", null]] }]);
    const zip = await JSZip.loadAsync(buf);
    expect(Object.keys(zip.files)).toEqual(expect.arrayContaining(["[Content_Types].xml", "xl/workbook.xml", "xl/worksheets/sheet1.xml", "xl/styles.xml"]));
    const sheet = await zip.file("xl/worksheets/sheet1.xml")!.async("string");
    expect(sheet).toContain("A&amp;B &lt;1&gt;");
    expect(sheet).toContain("<v>1234.5</v>");
    expect(sheet).toContain("ಕನ್ನಡ ಬಿಲ್");
    expect(csv([["a,b", 'say "hi"', 3]])).toBe('﻿"a,b","say ""hi""",3\r\n');
  });
});
