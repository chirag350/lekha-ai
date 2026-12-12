/**
 * The "6-mistake gauntlet": a second, clearly labelled demo business with one month of 20 bills and six planted,
 * high-stakes mistakes. Each mistake goes through the REAL engine path (intake, Credit Guard, Consignment Shield,
 * Notice Triage) — nothing is pre-marked as "caught". checkGauntlet() then verifies all six from the database.
 *
 * Dates are relative to the day it is run, so a reset just before the pitch is always current:
 * the challan is exactly 190 days old and the live consignment is inside its 8-hour extension window.
 */
import { and, eq } from "drizzle-orm";
import { db, t, eraseWithAudit } from "@/db";
import type { DocType, FilingStatus, ImsStatus, PaymentStatus } from "@/db/schema";
import type { Vision } from "@/agents/vision";
import { gstinCheckChar } from "@/gst/gstin";
import { addDays, daysBetween, previousPeriod, periodOf, todayIST } from "@/gst/period";
import { baseDocCheck, expiryStage } from "@/gst/eway";
import { section129 } from "@/gst/penalty";
import { noticeClock } from "@/gst/notices";
import { saleInvoicePdf } from "@/lib/pdf";
import { putDemoFile, deletePrefix } from "@/lib/storage";
import { embedBill } from "@/lib/billsearch";
import { portal, setPortalFailures } from "@/portal";
import { Ctx } from "@/engine/ctx";
import { deliver } from "@/engine/deliver";
import { saveExtraction, recheck, askNext } from "@/engine/flows/bills";
import { runCreditGuard, recommend, creditOf } from "@/engine/flows/credit";
import { ewayCheck } from "@/engine/flows/eway";
import { buildReturn, fileReturn, defaultPeriod } from "@/engine/flows/returns";
import { triageNotice } from "@/engine/flows/notices";
import { DEMO_PIN } from "./demo-seed";
import { seedComplianceDemo } from "./compliance-seed";
import { GAUNTLET_NAME, JANAI_OPERATOR_NAME, JANAI_DEMO_PIN } from "./demo-names";
import { hashPin } from "@/lib/pin";

const G = (s14: string) => s14 + gstinCheckChar(s14);
const P = (rupees: number) => Math.round(rupees * 100);
export const VIJAYA_ME = G("29AAKFV5512R1Z");
const NOTICE_REF = "ZD290000071234X";

const PARTY = {
  shakti: { name: "Shakti Steel Stockists", gstin: G("29AABFS4410K1Z") },
  peenya: { name: "Peenya Tools & Inserts", gstin: G("29AAGFP7731M1Z") },
  hosur: { name: "Hosur Castings", gstin: G("33AACFH2290N1Z") },
  annapoorna: { name: "Annapoorna Caterers", gstin: G("29AAPFA6612Q1Z") },
  kaveri: { name: "Kaveri Lubricants", gstin: G("29AABFK3398L1Z") },
  ganesh: { name: "Sri Ganesh Hardware", gstin: G("29AAQFG5521P1Z") },
  sai: { name: "Sai Packaging", gstin: G("29AAKFS8840J1Z") },
  hubli: { name: "Hubli Roadways (GTA)", gstin: G("29AAHFH1177T1Z") },
  mysore: { name: "Mysore Fasteners", gstin: G("29AAMFM9064C1Z") },
  navya: { name: "Navya Pumps", gstin: G("29AANFN2051E1Z") },
  deccan: { name: "Deccan Agro Machines", gstin: G("29AADFD7310F1Z") },
  malnad: { name: "Malnad Motors", gstin: G("29AAMFM4402G1Z") },
  sunrise: { name: "Sunrise Auto Components", gstin: G("27AAJFS4471D1Z") },
  heat: { name: "Hosur Heat Treaters (job worker)", gstin: G("33AAHFH8820H1Z") },
  cash: { name: "Cash customer", gstin: null as string | null },
};

export type VijayaSpec = {
  kind: "purchase" | "sale"; docType: DocType; party: { name: string; gstin: string | null }; no: string; date: string;
  desc: string; hsn: string; rate: number; taxable: number; filing?: FilingStatus; ims?: ImsStatus;
  pay?: { status: PaymentStatus; paid?: number }; reverseCharge?: boolean; planted?: number; faded?: boolean; jobWork?: boolean;
};

/** Dates spread across the return month, never in the future. */
function monthDates(period: string, today: string, n: number) {
  const [y, m] = period.split("-").map(Number);
  const end = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  const last = end < today ? end : addDays(today, -1);
  const span = Math.max(0, daysBetween(`${period}-01`, last));
  return Array.from({ length: n }, (_, i) => addDays(`${period}-01`, Math.round((i * span) / Math.max(1, n - 1))));
}

/** Pure seed specification for Vijaya Precision Works — shared by DB seeding and Vitest invariant tests. */
export function buildVijayaSpecs(period: string, history: string, today: string) {
  const d = monthDates(period, today, 18);
  // 18 bills across the return month + the 190-day-old challan + Sunrise Auto VPW/209 (in the return month) = 20.
  const month: VijayaSpec[] = [
    { kind: "purchase", docType: "PURCHASE", party: PARTY.shakti, no: "SSS/2211", date: d[0], desc: "EN8 round bars 40 mm", hsn: "7214", rate: 18, taxable: 120000, filing: "filed", ims: "ACCEPTED", pay: { status: "PAID" } },
    { kind: "sale", docType: "SALE", party: PARTY.navya, no: "VPW/26-27/201", date: d[1], desc: "Pump shafts (machined)", hsn: "8483", rate: 18, taxable: 145000 },
    { kind: "purchase", docType: "PURCHASE", party: PARTY.peenya, no: "PTI/889", date: d[2], desc: "Carbide turning inserts", hsn: "8209", rate: 18, taxable: 36500, filing: "filed", ims: "ACCEPTED", pay: { status: "PAID" } },
    // Mistake 2: a supplier that has not filed — tax credit at risk, polite reminder for the owner to approve
    { kind: "purchase", docType: "PURCHASE", party: PARTY.hosur, no: "HC/26/412", date: d[3], desc: "Grey iron castings", hsn: "7325", rate: 18, taxable: 300000, filing: "not_filed", ims: "PENDING_ACTION", pay: { status: "UNPAID" }, planted: 2 },
    { kind: "sale", docType: "SALE", party: PARTY.deccan, no: "VPW/26-27/202", date: d[4], desc: "Spur gears", hsn: "8483", rate: 18, taxable: 38000 },
    // Mistake 3: outdoor catering — blocked credit under s.17(5)(b)(i)
    { kind: "purchase", docType: "PURCHASE", party: PARTY.annapoorna, no: "AC/1187", date: d[5], desc: "Outdoor catering — staff Diwali lunch (85 plates)", hsn: "996334", rate: 18, taxable: 21250, filing: "filed", ims: "ACCEPTED", pay: { status: "PAID" }, planted: 3 },
    { kind: "sale", docType: "SALE", party: PARTY.malnad, no: "VPW/26-27/203", date: d[6], desc: "Bronze bushes", hsn: "8483", rate: 18, taxable: 32000 },
    { kind: "purchase", docType: "PURCHASE", party: PARTY.kaveri, no: "KL/3302", date: d[7], desc: "Soluble cutting oil 210 L", hsn: "2710", rate: 18, taxable: 14800, filing: "filed", ims: "PENDING_ACTION", pay: { status: "PART_PAID", paid: 8000 } },
    // Mistake 1: a faded bill — the invoice number can't be read and the second check disagrees on the tax
    { kind: "purchase", docType: "PURCHASE", party: PARTY.ganesh, no: "SG/4471", date: d[8], desc: "Emery rolls, gloves, files", hsn: "6805", rate: 18, taxable: 9600, faded: true, planted: 1 },
    { kind: "sale", docType: "SALE", party: PARTY.cash, no: "VPW/26-27/204", date: d[9], desc: "Machined spacers", hsn: "7318", rate: 18, taxable: 8500 },
    { kind: "purchase", docType: "PURCHASE", party: PARTY.sai, no: "SP/774", date: d[10], desc: "Corrugated cartons", hsn: "4819", rate: 18, taxable: 11200, filing: "filed", ims: "ACCEPTED", pay: { status: "UNPAID" } },
    { kind: "sale", docType: "SALE", party: PARTY.navya, no: "VPW/26-27/205", date: d[11], desc: "Shaft couplings", hsn: "8483", rate: 18, taxable: 41000 },
    { kind: "purchase", docType: "PURCHASE", party: PARTY.shakti, no: "SSS/2290", date: d[12], desc: "Bright bars 25 mm", hsn: "7215", rate: 18, taxable: 84000, filing: "filed", ims: "ACCEPTED", pay: { status: "PAID" } },
    { kind: "sale", docType: "SALE", party: PARTY.deccan, no: "VPW/26-27/206", date: d[13], desc: "Chain sprockets", hsn: "8483", rate: 18, taxable: 38500 },
    { kind: "purchase", docType: "PURCHASE", party: PARTY.peenya, no: "PTI/931", date: d[14], desc: "HSS drills and taps", hsn: "8207", rate: 18, taxable: 18900, filing: "filed", ims: "PENDING_ACTION", pay: { status: "PAID" } },
    { kind: "sale", docType: "SALE", party: PARTY.cash, no: "VPW/26-27/207", date: d[15], desc: "Dowel pins", hsn: "7318", rate: 18, taxable: 6200 },
    { kind: "purchase", docType: "PURCHASE", party: PARTY.sai, no: "SP/802", date: d[16], desc: "VCI anti-rust bags", hsn: "3923", rate: 18, taxable: 6400, filing: "filed", ims: "ACCEPTED", pay: { status: "UNPAID" } },
    { kind: "sale", docType: "SALE", party: PARTY.malnad, no: "VPW/26-27/208", date: d[17], desc: "Hinge pins", hsn: "7318", rate: 18, taxable: 22000 },
  ];
  // Mistake 4: a delivery challan for inter-state job work, dated 190 days ago
  const challan: VijayaSpec = { kind: "sale", docType: "DELIVERY_CHALLAN", party: PARTY.heat, no: "VPW/DC/014", date: addDays(today, -190), desc: "Gear blanks sent for heat treatment (job work)", hsn: "8483", rate: 0, taxable: 120000, jobWork: true, planted: 4 };
  // Mistake 5: an inter-state consignment inside the return month carrying ₹90,000 IGST (so all 9 sales reconcile in November)
  const live: VijayaSpec = { kind: "sale", docType: "SALE", party: PARTY.sunrise, no: "VPW/26-27/209", date: d[17], desc: "Transmission shafts (machined)", hsn: "8483", rate: 18, taxable: 500000, planted: 5 };
  // History for mistake 6: the month the DRC-01C is about (credit claimed in GSTR-3B that GSTR-2B did not show)
  const past: VijayaSpec[] = [
    { kind: "purchase", docType: "PURCHASE", party: PARTY.hubli, no: "HR/6610", date: `${history}-12`, desc: "Goods transport (GTA) Bengaluru–Hosur", hsn: "9965", rate: 5, taxable: 40000, reverseCharge: true, ims: "ACCEPTED", pay: { status: "PAID" } },
    { kind: "sale", docType: "SALE", party: PARTY.navya, no: "VPW/26-27/150", date: `${history}-15`, desc: "Pump shafts (machined)", hsn: "8483", rate: 18, taxable: 240000 },
    { kind: "purchase", docType: "PURCHASE", party: PARTY.mysore, no: "MF/1430", date: `${history}-20`, desc: "High-tensile bolts", hsn: "7318", rate: 18, taxable: 60000, filing: "filed", ims: "ACCEPTED", pay: { status: "PAID" } },
    { kind: "purchase", docType: "PURCHASE", party: PARTY.shakti, no: "SSS/2198", date: `${history}-28`, desc: "EN8 round bars 50 mm", hsn: "7214", rate: 18, taxable: 100000, filing: "filed", ims: "ACCEPTED", pay: { status: "PAID" } },
  ];
  return { month, challan, live, past };
}

export async function findGauntlet() {
  return db.query.businesses.findFirst({ where: and(eq(t.businesses.isDemo, true), eq(t.businesses.name, GAUNTLET_NAME)) });
}

export async function seedGauntlet() {
  await setPortalFailures(0); // a clean portal for the pitch

  // Reset ONLY the gauntlet business (the one path allowed to remove audit rows for demo data).
  const old = await findGauntlet();
  const oldOp = await db.query.users.findFirst({ where: and(eq(t.users.role, "janai_operator"), eq(t.users.name, JANAI_OPERATOR_NAME)) });
  if (oldOp) await eraseWithAudit((tx) => tx.delete(t.users).where(eq(t.users.id, oldOp.id)));
  if (old) {
    await deletePrefix(`bills/${old.id}`);
    await deletePrefix(`returns/${old.id}`);
    await eraseWithAudit(async (tx) => {
      await tx.delete(t.businesses).where(eq(t.businesses.id, old.id));
      if (old.ownerId) await tx.delete(t.users).where(eq(t.users.id, old.ownerId));
    });
  }

  const [owner] = await db.insert(t.users).values({ name: GAUNTLET_NAME, role: "owner", lang: "en", consentAt: new Date(), pinHash: DEMO_PIN }).returning();
  const [biz] = await db.insert(t.businesses).values({ ownerId: owner.id, name: GAUNTLET_NAME, gstin: VIJAYA_ME, stateCode: "29", isDemo: true,
    address: "Demo address, Peenya Industrial Area, Bengaluru, Karnataka",
    // JanAI Café: the owner's café PIN is unified with the owner Demo PIN (2468).
    assistedPinHash: hashPin(JANAI_DEMO_PIN) }).returning();
  await db.insert(t.users).values({ name: JANAI_OPERATOR_NAME, role: "janai_operator", lang: "en", consentAt: new Date() });
  const ctx = new Ctx(owner, biz, "web", null, {});

  const today = todayIST();
  const period = defaultPeriod();
  const history = previousPeriod(previousPeriod(period)); // the month the DRC-01C is about
  const nextOfHistory = previousPeriod(period);
  const { month, challan, live, past } = buildVijayaSpecs(period, history, today);

  const ids = new Map<VijayaSpec, string>();
  async function insert(s: VijayaSpec, status: "confirmed" | "reading" = "confirmed") {
    const taxable = P(s.taxable), tax = Math.round((taxable * s.rate) / 100);
    const supplierState = s.kind === "purchase" ? s.party.gstin?.slice(0, 2) : "29";
    const pos = s.kind === "sale" ? (s.party.gstin?.slice(0, 2) ?? "29") : "29";
    const inter = supplierState !== pos;
    const cgst = inter ? 0 : Math.floor(tax / 2), sgst = inter ? 0 : tax - cgst, igst = inter ? tax : 0;
    const total = taxable + tax;
    const item = { description: s.desc, hsn: s.hsn, qty: null, unit: null, ratePct: s.rate, taxablePaise: taxable };
    const extraction = { doc_type: s.docType === "DELIVERY_CHALLAN" ? "delivery_challan" : "tax_invoice", job_work: s.jobWork ?? null, buyerGstinOnBill: s.kind === "purchase" ? VIJAYA_ME : s.party.gstin };
    const [b] = await db.insert(t.bills).values({
      businessId: biz.id, kind: s.kind, docType: s.docType, status, partyName: s.party.name, partyGstin: s.party.gstin, invoiceNo: s.no, invoiceDate: s.date,
      placeOfSupply: pos, items: [item], taxablePaise: taxable, cgstPaise: cgst, sgstPaise: sgst, igstPaise: igst, totalPaise: total, period: periodOf(s.date),
      source: "demo", confirmedAt: status === "confirmed" ? new Date(`${s.date}T12:00:00+05:30`) : null, extraction, imsStatus: s.ims ?? null,
      paymentStatus: s.pay?.status ?? "UNPAID", paidPaise: s.pay?.status === "PAID" ? total : P(s.pay?.paid ?? 0),
      paymentDate: s.pay && s.pay.status !== "UNPAID" ? addDays(s.date, 7) < today ? addDays(s.date, 7) : today : null,
      reverseCharge: s.reverseCharge ?? null,
    }).returning();
    const seller = s.kind === "sale" ? { name: biz.name, gstin: VIJAYA_ME } : s.party;
    const buyer = s.kind === "sale" ? s.party : { name: biz.name, gstin: VIJAYA_ME };
    const pdf = await saleInvoicePdf({ seller: { ...seller, address: "Sample address", stateCode: seller.gstin?.slice(0, 2) ?? null }, buyer, invoiceNo: s.no,
      invoiceDate: s.date.split("-").reverse().join("-"), placeOfSupply: pos, items: [item], taxable, cgst, sgst, igst, total, sample: true, faded: s.faded,
      title: s.docType === "DELIVERY_CHALLAN" ? "DELIVERY CHALLAN" : undefined });
    const fp = `bills/${biz.id}/${b.id}.pdf`;
    await putDemoFile(fp, pdf, "application/pdf");
    await db.update(t.bills).set({ filePath: fp, fileMime: "application/pdf" }).where(eq(t.bills.id, b.id));
    if (s.kind === "purchase" && s.party.gstin) {
      await db.insert(t.parties).values({ businessId: biz.id, gstin: s.party.gstin, name: s.party.name, stateCode: s.party.gstin.slice(0, 2), source: "demo" }).onConflictDoNothing();
    }
    ids.set(s, b.id);
    return b;
  }
  const load = async (s: VijayaSpec) => (await db.query.bills.findFirst({ where: eq(t.bills.id, ids.get(s)!) }))!;

  // ── History month: filed return whose credit GSTR-2B didn't fully show (sets up the DRC-01C) ──
  for (const s of past) {
    const b = await insert(s);
    await recheck(ctx, b.id);
    if (s.kind === "purchase" && !s.reverseCharge) {
      // The owner marked these suppliers "filed" themselves; GSTR-2B for that month did not show them.
      await db.insert(t.creditChecks).values({ billId: b.id, businessId: biz.id, status: "filed", source: "manual", creditPaise: creditOf(b), checkedAt: new Date(), checkedBy: owner.id });
    }
  }
  const [up] = await db.insert(t.gstr2bUploads).values({ businessId: biz.id, period: nextOfHistory, entries: 1, matched: 1 }).returning();
  // Shakti Steel reported SSS/2198 a month late: it is in the NEXT month's GSTR-2B (a timing difference).
  await db.insert(t.gstr2bEntries).values({ businessId: biz.id, uploadId: up.id, period: nextOfHistory, supplierGstin: PARTY.shakti.gstin, supplierName: PARTY.shakti.name,
    invoiceNo: "SSS/2198", invoiceDate: `${history}-28`, taxablePaise: P(100000), taxPaise: P(18000) });
  const hr = await buildReturn(biz.id, history);
  if (hr) await fileReturn(hr.id, owner.id, "pin");

  // ── The return month ──
  for (const s of month) {
    if (s.faded) {
      // Mistake 1 through the real intake path: the reader couldn't see the invoice number; the second Gemini pass disagreed on CGST/SGST.
      const b = await insert(s, "reading");
      const taxable = s.taxable, tax = Math.round(taxable * 0.18 * 100) / 100;
      await saveExtraction(ctx, b.id, {
        doc_type: "tax_invoice", seller: { name: s.party.name, gstin: s.party.gstin, address: null }, buyer: { name: biz.name, gstin: VIJAYA_ME, address: null },
        invoice_no: null, invoice_date: s.date, place_of_supply: "29",
        items: [{ description: s.desc, hsn: s.hsn, qty: null, unit: null, rate_pct: s.rate, taxable }],
        taxable, cgst: tax / 2, sgst: tax / 2, igst: 0, cess: 0, total: taxable + tax,
        low_confidence: ["invoice_no", "cgst", "sgst"], verifyMismatch: ["cgst", "sgst"],
      }, { suggestedRate: null });
      await askNext(ctx, b.id);
      continue;
    }
    const b = await insert(s);
    await recheck(ctx, b.id);
    if (s.kind === "purchase") {
      await db.insert(t.creditChecks).values({ billId: b.id, businessId: biz.id, status: s.filing ?? "not_checked", source: "demo", creditPaise: creditOf(b), checkedAt: new Date() });
      if (s.planted === 2 || s.planted === 3) await runCreditGuard(ctx, await load(s)); // the real Credit Guard card (+ reminder / blocked-credit card)
      else {
        const r = recommend(await load(s), s.filing ?? "not_checked");
        await db.insert(t.billDecisions).values({ billId: b.id, recommendation: r.rec, reasonCode: r.reason,
          ...(s.ims === "ACCEPTED" ? { decision: "accept" as const, decidedBy: owner.id, decidedAt: new Date() } : {}) });
      }
    }
    // The one big local sale went out last month with a Part-A-only e-way bill (intra-state, under 50 km) and was delivered.
    if (s.no === "VPW/26-27/201") {
      const g = await portal.generateEwayBill({ distanceKm: 18, odc: false, partBAt: null, now: new Date(`${s.date}T10:00:00+05:30`) });
      await db.insert(t.ewayBills).values({ businessId: biz.id, billId: b.id, status: "delivered", distanceKm: 18, interState: false, simRef: g.ref, generatedAt: g.generatedAt });
    }
  }

  // Mistake 4 through the real Consignment Shield check: blocked by the 180-day rule.
  const dc = await insert(challan);
  await recheck(ctx, dc.id);
  await ewayCheck(ctx, await load(challan));

  // Mistake 5: the live consignment. Demo timing: validity is set to end 5 hours after this reset, so the
  // 8-hour extension window is open during the pitch (the scheduler sends the alert with the s.129 exposure).
  const lb = await insert(live);
  await recheck(ctx, lb.id);
  const genAt = new Date(Date.now() - 2 * 86_400_000);
  const g = await portal.generateEwayBill({ distanceKm: 860, odc: false, partBAt: genAt, now: genAt });
  await db.insert(t.ewayBills).values({ businessId: biz.id, billId: lb.id, status: "generated", distanceKm: 860, interState: true, vehicleNo: "KA51AC7788",
    transporterName: "Demo: Sahyadri Logistics", simRef: g.ref, generatedAt: genAt, partBAt: genAt, validUntil: new Date(Date.now() + 5 * 3600_000) });

  const toEmbed = [...month, challan, live].filter((s) => !s.faded).map((s) => ids.get(s)!);
  let embedTimer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([
    (async () => {
      for (let i = 0; i < toEmbed.length; i += 5) {
        await Promise.allSettled(toEmbed.slice(i, i + 5).map((id) => embedBill(id)));
      }
    })(),
    new Promise<void>((r) => { embedTimer = setTimeout(r, 15_000); }),
  ]).finally(() => { if (embedTimer) clearTimeout(embedTimer); });
  await buildReturn(biz.id, period);

  // Mistake 6 through the real Notice Triage path: a DRC-01C for the history month, issued 2 days ago.
  await triageNotice(ctx, {
    notice_text: `Intimation of difference in input tax credit availed in GSTR-3B and available in GSTR-2B (DRC-01C), Rule 88D. Reference ${NOTICE_REF}.`,
    notice: { type: "DRC-01C", ref_no: NOTICE_REF, issued_on: addDays(today, -2), period: history, amount: 30800 },
  } as unknown as Vision, null);

  // The owner sees this whole conversation in the Ask Lekha drawer.
  await deliver(owner, "web", ctx.out);
  await seedComplianceDemo(biz.id, "machine_shop");
  return { ownerId: owner.id, businessId: biz.id, period, history };
}

export type GauntletCheck = { n: number; name: string; ok: boolean; detail: string };

/** Verifies all six planted mistakes are caught, using the same calculators the product uses. */
export async function checkGauntlet(now = new Date()): Promise<GauntletCheck[]> {
  const biz = await findGauntlet();
  if (!biz) return [{ n: 0, name: "Gauntlet business exists", ok: false, detail: "run pnpm gauntlet" }];
  const today = todayIST(now);
  const bills = await db.query.bills.findMany({ where: eq(t.bills.businessId, biz.id) });
  const byNo = (no: string) => bills.find((b) => b.invoiceNo === no);
  const rupees = (p: number) => `₹${(p / 100).toLocaleString("en-IN")}`;
  const out: GauntletCheck[] = [];

  const faded = bills.find((b) => b.partyName === PARTY.ganesh.name);
  out.push({ n: 1, name: "Faded bill: unclear field asked, never guessed", ok: !!faded && faded.status === "needs_info" && faded.invoiceNo === null
    && faded.missing.includes("invoiceNo") && faded.issues.some((i) => i.code === "second_read"),
    detail: faded ? `status ${faded.status}, missing [${faded.missing}], second check: ${faded.issues.find((i) => i.code === "second_read")?.params?.fields ?? "—"}` : "missing" });

  const hosur = byNo("HC/26/412");
  const hc = hosur ? await db.query.creditChecks.findFirst({ where: eq(t.creditChecks.billId, hosur.id) }) : undefined;
  const rem = hosur ? await db.query.supplierReminders.findFirst({ where: eq(t.supplierReminders.billId, hosur.id) }) : undefined;
  out.push({ n: 2, name: "Non-filing supplier: credit at risk + reminder awaiting owner's OK", ok: hc?.status === "not_filed" && (hc?.creditPaise ?? 0) > 0
    && !!rem && rem.status === "draft" && /GSTR-2B/.test(rem.text),
    detail: hc ? `credit at risk ${rupees(hc.creditPaise)}, reminder ${rem ? `${rem.status} (English)` : "missing"}` : "missing" });

  const food = byNo("AC/1187");
  out.push({ n: 3, name: "Catering bill flagged as s.17(5) blocked credit", ok: !!food && food.blockedFlags.some((h) => h.code === "FOOD_CATERING" && h.citation === "CGST Act s.17(5)(b)(i)") && food.blockedCreditPaise > 0,
    detail: food ? `${food.blockedFlags[0]?.citation ?? "no flag"}, ${rupees(food.blockedCreditPaise)} kept out of the return` : "missing" });

  const dc = byNo("VPW/DC/014");
  const dce = dc ? await db.query.ewayBills.findFirst({ where: eq(t.ewayBills.billId, dc.id) }) : undefined;
  const age = dc?.invoiceDate ? baseDocCheck(dc.invoiceDate, today) : null;
  // Planted 190 days old on the seeding day; it ages a day each day after, so check the rule (> 180 days), not the exact age.
  out.push({ n: 4, name: "190-day-old challan blocked by the 180-day e-way bill rule", ok: dce?.status === "blocked" && !!age && age.ageDays > age.maxDays && !age.ok,
    detail: age ? `${age.ageDays} days old, e-way bill ${dce?.status ?? "none"}` : "missing" });

  const lb = byNo("VPW/26-27/209");
  const le = lb ? await db.query.ewayBills.findFirst({ where: eq(t.ewayBills.billId, lb.id) }) : undefined;
  const tax = lb ? lb.cgstPaise + lb.sgstPaise + lb.igstPaise + lb.cessPaise : 0;
  const stage = le?.validUntil ? expiryStage(le.validUntil, now) : null;
  const pen = section129({ taxPaise: tax, valuePaise: lb?.totalPaise ?? 0 });
  out.push({ n: 5, name: "Live consignment in the 8-hour window: ₹1,80,000 s.129 exposure", ok: le?.status === "generated" && stage === "extend_now" && tax === P(90000) && pen.ownerComesForward === P(180000),
    detail: `GST ${rupees(tax)}, window ${stage ?? "—"}, exposure ${rupees(pen.ownerComesForward)} (owner comes forward)` });

  const nt = await db.query.notices.findFirst({ where: and(eq(t.notices.businessId, biz.id), eq(t.notices.noticeType, "DRC-01C")) });
  const clock = nt?.issuedOn ? noticeClock("DRC-01C", nt.issuedOn, now) : null;
  const kinds = ((nt?.explanations ?? []) as { kind: string }[]).map((e) => e.kind);
  const draft = (nt?.reply as { draft?: string } | null)?.draft ?? "";
  out.push({ n: 6, name: "DRC-01C reconciled into a ready Part B draft", ok: !!nt && nt.status === "draft_ready" && !!clock && !clock.overdue && clock.daysLeft <= 7
    && kinds.includes("rcm") && kinds.includes("timing") && nt.drc03Paise === P(10800) && draft.length > 40,
    detail: nt ? `${rupees(nt.gapPaise)} in notice, ${rupees(nt.explainedPaise)} explained (${kinds.join(" + ")}), ${rupees(nt.drc03Paise)} via DRC-03, ${clock?.daysLeft ?? "?"} days left` : "missing" });

  // No accidental mistakes: every other bill in the month must be clean.
  const planted = new Set(["AC/1187"]);
  const noisy = bills.filter((b) => b.status === "confirmed" && !planted.has(b.invoiceNo ?? "") && b.issues.length);
  out.push({ n: 7, name: "No unplanned problems on the other bills", ok: noisy.length === 0, detail: noisy.map((b) => `${b.invoiceNo}: ${b.issues.map((i) => i.code)}`).join("; ") || "all clean" });
  return out;
}
