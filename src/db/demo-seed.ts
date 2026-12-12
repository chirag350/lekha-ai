import crypto from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { writeFile, mkdir } from "node:fs/promises";
import { db, t, eraseWithAudit } from "@/db";
import { gstinCheckChar } from "@/gst/gstin";
import { saleInvoicePdf } from "@/lib/pdf";
import { putDemoFile } from "@/lib/storage";
import { checkBill, missingFields } from "@/gst/billcheck";
import { buildReturn } from "@/engine/flows/returns";
import { recommend } from "@/engine/flows/credit";
import { validUntil } from "@/gst/eway";
import { CANTEEN_NAME, GAUNTLET_NAME, HARDWARE_NAME, OWNER_DEMO_PIN } from "./demo-names";
import { seedComplianceDemo } from "./compliance-seed";

/**
 * Builds the clearly labelled Demo Businesses. Safe to re-run: it wipes and rebuilds only demo data.
 * Bills here are SAMPLE documents with planted mistakes, so judges can see every feature in two minutes.
 */
export const DEMO_PIN = (() => { const salt = "demo0000"; return `${salt}:${crypto.scryptSync(OWNER_DEMO_PIN, salt, 32).toString("hex")}`; })();

const G = (s14: string) => s14 + gstinCheckChar(s14);
const P = (r: number) => Math.round(r * 100);

export const MANJUNATH_ME = G("29AAJFM4821K1Z");

export type ManjunathSeed = {
  kind: "purchase" | "sale"; party: string; gstin: string | null; no: string; date: string; desc: string; hsn: string; rate: number;
  taxable: number; tax?: "intra" | "inter"; filing?: "filed" | "not_filed"; total?: number; buyerGstin?: string; eway?: "none" | "generated";
};

const S = {
  shree: G("29AACFS1234B1Z"), kaveri: G("29AABFK5678C1Z"), deccan: G("36AACFD2468E1Z"), mysore: G("29AAGFM1357D1Z"),
  sai: G("29AAKFS9753F1Z"), ganesh: G("27AABFG8642H1Z"), bharat: G("33AAJFB7531J1Z"), raj: G("29AAHFR3579L1Z"),
  ravi: G("29AAEFR1122M1Z"), lakshmi: G("29AAQFL3344N1Z"),
};

export const MANJUNATH_BILLS: ManjunathSeed[] = [
  { kind: "purchase", party: "Shree Cement Distributors", gstin: S.shree, no: "SCD/1184", date: "2026-11-03", desc: "Cement OPC 53 (50 kg) x 200", hsn: "2523", rate: 18, taxable: 64000, filing: "filed" },
  { kind: "purchase", party: "Kaveri Steel Traders", gstin: S.kaveri, no: "KST-2291", date: "2026-11-05", desc: "TMT bars 12mm", hsn: "7214", rate: 18, taxable: 88500, filing: "filed" },
  { kind: "purchase", party: "Deccan Paints & Hardware", gstin: S.deccan, no: "DPH/26/772", date: "2026-11-07", desc: "Emulsion paint 20L x 30", hsn: "3209", rate: 18, taxable: 54000, tax: "inter", filing: "not_filed" },
  // Planted mistake 1: IGST charged on a same-state purchase
  { kind: "purchase", party: "Mysore Electricals", gstin: S.mysore, no: "ME-0457", date: "2026-11-08", desc: "Copper wire 2.5 sq mm", hsn: "8544", rate: 18, taxable: 23400, tax: "inter", filing: "filed" },
  { kind: "purchase", party: "Sai Plumbing Supplies", gstin: S.sai, no: "SPS/903", date: "2026-11-10", desc: "PVC pipes and fittings", hsn: "3917", rate: 18, taxable: 18750, filing: "filed" },
  // Planted mistake 2: the same bill sent twice
  { kind: "purchase", party: "Sai Plumbing Supplies", gstin: S.sai, no: "SPS/903", date: "2026-11-10", desc: "PVC pipes and fittings", hsn: "3917", rate: 18, taxable: 18750, filing: "filed" },
  // Planted mistake 3: bill made out to someone else's GSTIN
  { kind: "purchase", party: "Ganesh Tools", gstin: S.ganesh, no: "GT/11/208", date: "2026-11-12", desc: "Power drill set x 6", hsn: "8467", rate: 18, taxable: 31200, tax: "inter", filing: "filed", buyerGstin: G("29AAAFX9999X1Z") },
  // Planted mistake 4: totals don't add up
  { kind: "purchase", party: "Bharat Pipes", gstin: S.bharat, no: "BP-6610", date: "2026-11-14", desc: "GI pipes 1 inch", hsn: "7306", rate: 18, taxable: 42000, tax: "inter", filing: "filed", total: 51000 },
  { kind: "purchase", party: "Raj Hardware Wholesale", gstin: S.raj, no: "RHW/3321", date: "2026-11-16", desc: "Door hinges and locks", hsn: "8302", rate: 18, taxable: 15600, filing: "not_filed" },
  { kind: "purchase", party: "Shree Cement Distributors", gstin: S.shree, no: "SCD/1231", date: "2026-11-20", desc: "Cement PPC (50 kg) x 150", hsn: "2523", rate: 18, taxable: 46500, filing: "filed" },
  { kind: "purchase", party: "Kaveri Steel Traders", gstin: S.kaveri, no: "KST-2340", date: "2026-11-24", desc: "Binding wire", hsn: "7217", rate: 18, taxable: 9800, filing: "not_filed" },
  { kind: "sale", party: "Ravi Constructions", gstin: S.ravi, no: "MH/26-27/0412", date: "2026-11-04", desc: "Cement OPC 53 x 120", hsn: "2523", rate: 18, taxable: 44400 },
  { kind: "sale", party: "Lakshmi Builders", gstin: S.lakshmi, no: "MH/26-27/0413", date: "2026-11-09", desc: "TMT bars and binding wire", hsn: "7214", rate: 18, taxable: 96000, eway: "generated" },
  // Planted mistake 5: a big sale whose truck has no e-way bill yet
  { kind: "sale", party: "Ravi Constructions", gstin: S.ravi, no: "MH/26-27/0414", date: "2026-11-15", desc: "Paint and fittings", hsn: "3209", rate: 18, taxable: 72500, eway: "none" },
  { kind: "sale", party: "Cash customer", gstin: null, no: "MH/26-27/0415", date: "2026-11-17", desc: "Hand tools", hsn: "8205", rate: 18, taxable: 8400 },
  // Planted mistake 6: 12% rate on a bill dated after GST 2.0
  { kind: "sale", party: "Cash customer", gstin: null, no: "MH/26-27/0416", date: "2026-11-19", desc: "Sanitary fittings", hsn: "6910", rate: 12, taxable: 12500 },
  { kind: "sale", party: "Lakshmi Builders", gstin: S.lakshmi, no: "MH/26-27/0417", date: "2026-11-22", desc: "Cement PPC x 100", hsn: "2523", rate: 18, taxable: 37000 },
  { kind: "sale", party: "Cash customer", gstin: null, no: "MH/26-27/0418", date: "2026-11-25", desc: "Locks and hinges", hsn: "8302", rate: 18, taxable: 6200 },
  { kind: "sale", party: "Ravi Constructions", gstin: S.ravi, no: "MH/26-27/0419", date: "2026-11-27", desc: "PVC pipes", hsn: "3917", rate: 18, taxable: 21000 },
  { kind: "sale", party: "Cash customer", gstin: null, no: "MH/26-27/0420", date: "2026-11-28", desc: "Electrical wire", hsn: "8544", rate: 18, taxable: 4300 },
];

export async function seedDemo(opts: { writeSamples?: boolean } = {}) {
  // Wipe old demo data (except Vijaya Precision Works, which has its own reset via pnpm gauntlet).
  const old = (await db.query.businesses.findMany({ where: eq(t.businesses.isDemo, true) })).filter((b) => b.name !== GAUNTLET_NAME);
  const oldOwners = old.map((b) => b.ownerId!).filter(Boolean);
  await eraseWithAudit(async (tx) => {
    if (old.length) await tx.delete(t.businesses).where(inArray(t.businesses.id, old.map((b) => b.id)));
    if (oldOwners.length) await tx.delete(t.users).where(inArray(t.users.id, oldOwners));
  });

  async function makeBiz(name: string, gstin: string, lang: "en" | "hi" | "kn") {
    const [owner] = await db.insert(t.users).values({ name, role: "owner", lang, consentAt: new Date(), pinHash: DEMO_PIN }).returning();
    const [biz] = await db.insert(t.businesses).values({ ownerId: owner.id, name, gstin, stateCode: gstin.slice(0, 2), isDemo: true,
      address: "Demo address, Bengaluru, Karnataka" }).returning();
    return { owner, biz };
  }

  const main = await makeBiz(HARDWARE_NAME, MANJUNATH_ME, "en");
  const ME = main.biz.gstin!;

  const seenInv = new Map<string, string>();
  for (const s of MANJUNATH_BILLS) {
    const taxable = P(s.taxable), tax = Math.round((taxable * s.rate) / 100);
    const inter = s.tax === "inter";
    const cgst = inter ? 0 : Math.floor(tax / 2), sgst = inter ? 0 : tax - cgst, igst = inter ? tax : 0;
    const total = s.total ? P(s.total) : taxable + tax;
    const item = { description: s.desc, hsn: s.hsn, qty: null, unit: null, ratePct: s.rate, taxablePaise: taxable };
    const pos = s.kind === "sale" ? (s.gstin ? s.gstin.slice(0, 2) : "29") : "29";
    const facts = { kind: s.kind, businessGstin: ME, partyGstin: s.gstin, buyerGstinOnBill: s.kind === "purchase" ? s.buyerGstin ?? ME : null,
      invoiceNo: s.no, invoiceDate: s.date, placeOfSupply: pos, items: [item], taxablePaise: taxable, cgstPaise: cgst, sgstPaise: sgst, igstPaise: igst, cessPaise: 0, totalPaise: total };
    const key = `${s.gstin}|${s.no}`;
    const issues = checkBill(facts, { today: "2026-12-01", duplicateOf: seenInv.get(key) ?? null });
    const [b] = await db.insert(t.bills).values({
      businessId: main.biz.id, kind: s.kind, status: "confirmed", partyName: s.party, partyGstin: s.gstin, invoiceNo: s.no, invoiceDate: s.date,
      placeOfSupply: pos, items: [item], taxablePaise: taxable, cgstPaise: cgst, sgstPaise: sgst, igstPaise: igst, totalPaise: total,
      period: s.date.slice(0, 7), missing: missingFields(facts), issues, source: "demo", confirmedAt: new Date(s.date),
      extraction: { buyerGstinOnBill: facts.buyerGstinOnBill },
    }).returning();
    seenInv.set(key, b.id);
    const seller = s.kind === "sale" ? { name: main.biz.name, gstin: ME } : { name: s.party, gstin: s.gstin };
    const buyer = s.kind === "sale" ? { name: s.party, gstin: s.gstin } : { name: main.biz.name, gstin: s.buyerGstin ?? ME };
    const pdf = await saleInvoicePdf({ seller: { ...seller, address: "Sample address", stateCode: seller.gstin?.slice(0, 2) ?? null }, buyer, invoiceNo: s.no,
      invoiceDate: s.date.split("-").reverse().join("-"), placeOfSupply: pos, items: [item], taxable, cgst, sgst, igst, total, sample: true });
    const fp = `bills/${main.biz.id}/${b.id}.pdf`;
    await putDemoFile(fp, pdf, "application/pdf");
    await db.update(t.bills).set({ filePath: fp, fileMime: "application/pdf" }).where(eq(t.bills.id, b.id));

    if (s.kind === "purchase" && s.gstin) {
      const party = await db.insert(t.parties).values({ businessId: main.biz.id, gstin: s.gstin, name: s.party, stateCode: s.gstin.slice(0, 2), source: "demo" }).onConflictDoNothing().returning();
      if (party[0]) await db.update(t.bills).set({ partyId: party[0].id }).where(eq(t.bills.id, b.id));
      const status = s.filing ?? "not_checked";
      await db.insert(t.creditChecks).values({ billId: b.id, businessId: main.biz.id, status, source: "demo", creditPaise: cgst + sgst + igst, checkedAt: new Date() });
      const r = recommend({ ...b, issues } as typeof b, status);
      await db.insert(t.billDecisions).values({ billId: b.id, recommendation: r.rec, reasonCode: r.reason });
    }
    if (s.kind === "sale" && s.eway) {
      const gen = new Date(`${s.date}T09:00:00+05:30`);
      await db.insert(t.ewayBills).values({ businessId: main.biz.id, billId: b.id, distanceKm: s.eway === "generated" ? 180 : null,
        status: s.eway === "generated" ? "generated" : "draft", vehicleNo: s.eway === "generated" ? "KA05AB4821" : null,
        simRef: s.eway === "generated" ? "SIM-EWB-DEMO000413" : null, generatedAt: s.eway === "generated" ? gen : null,
        validUntil: s.eway === "generated" ? validUntil(gen, 180) : null });
    }
  }
  await buildReturn(main.biz.id, "2026-11");

  // Food / canteen / mess business demonstrating FSSAI annual FoSCoS fee & 12-staff ESI rules (Form D-1 does not apply to canteens).
  const canteen = await makeBiz(CANTEEN_NAME, G("29AABFA8821C1Z"), "en");
  const canteenBills = [
    { kind: "purchase" as const, party: "Kaveri Dairy & Provisions", gstin: G("29AABFK8821D1Z"), no: "KDP/412", date: "2026-11-08", desc: "Cooking oil & dry rations", hsn: "1511", rate: 5, taxable: 84000, filing: "filed" as const },
    { kind: "sale" as const, party: "Hostel Mess Meal Supply", gstin: G("29AAACH7712M1Z"), no: "ACM/26-27/091", date: "2026-11-28", desc: "Monthly canteen catering service", hsn: "9963", rate: 5, taxable: 320000 },
  ];
  for (const cb of canteenBills) {
    const taxable = P(cb.taxable), tax = Math.round((taxable * cb.rate) / 100);
    const cgst = Math.floor(tax / 2), sgst = tax - cgst;
    const [b] = await db.insert(t.bills).values({
      businessId: canteen.biz.id, kind: cb.kind, status: "confirmed", partyName: cb.party, partyGstin: cb.gstin, invoiceNo: cb.no, invoiceDate: cb.date,
      placeOfSupply: "29", items: [{ description: cb.desc, hsn: cb.hsn, qty: null, unit: null, ratePct: cb.rate, taxablePaise: taxable }],
      taxablePaise: taxable, cgstPaise: cgst, sgstPaise: sgst, igstPaise: 0, totalPaise: taxable + tax, period: "2026-11", source: "demo", confirmedAt: new Date(cb.date),
      imsStatus: cb.kind === "purchase" ? "ACCEPTED" : null,
    }).returning();
    if (cb.kind === "purchase") {
      await db.insert(t.creditChecks).values({ billId: b.id, businessId: canteen.biz.id, status: cb.filing, source: "demo", creditPaise: tax, checkedAt: new Date() });
      await db.insert(t.billDecisions).values({ billId: b.id, recommendation: "accept", reasonCode: "filed_clean", decision: "accept", decidedBy: canteen.owner.id, decidedAt: new Date() });
    }
  }
  await buildReturn(canteen.biz.id, "2026-11");

  await seedComplianceDemo(main.biz.id, "hardware");
  await seedComplianceDemo(canteen.biz.id, "canteen");

  if (!opts.writeSamples) return { mainOwnerId: main.owner.id, canteenOwnerId: canteen.owner.id };
  await mkdir("public/samples", { recursive: true });
  const samples = [
    { file: "sample-purchase-bill.pdf", seller: { name: "Nandi Agro Suppliers", gstin: G("29AABFN4433R1Z") }, buyer: { name: "Your Shop", gstin: null as string | null }, no: "NAS/2026/0917", desc: "Fertiliser bags x 40", hsn: "3105", rate: 5, taxable: 36000 },
    { file: "sample-sale-bill.pdf", seller: { name: "Your Shop", gstin: null as string | null }, buyer: { name: "Hubli Traders", gstin: G("29AAIFH6655S1Z") }, no: "YS/26-27/0042", desc: "Steel almirah x 12", hsn: "9403", rate: 18, taxable: 64800 },
  ];
  for (const s of samples) {
    const taxable = P(s.taxable), tax = Math.round((taxable * s.rate) / 100);
    const pdf = await saleInvoicePdf({ seller: { ...s.seller, address: "Sample address, Karnataka", stateCode: "29" }, buyer: s.buyer, invoiceNo: s.no, invoiceDate: "28-11-2026",
      placeOfSupply: "29", items: [{ description: s.desc, hsn: s.hsn, ratePct: s.rate, taxablePaise: taxable }], taxable, cgst: Math.floor(tax / 2), sgst: tax - Math.floor(tax / 2), igst: 0,
      total: taxable + tax, sample: true });
    await writeFile(`public/samples/${s.file}`, pdf);
  }
  return { mainOwnerId: main.owner.id, canteenOwnerId: canteen.owner.id };
}
