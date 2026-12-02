import type { BillItem, DocType } from "@/db/schema";

export type ReturnBill = {
  id: string;
  kind: "purchase" | "sale";
  partyGstin: string | null;
  partyName: string | null;
  invoiceNo: string | null;
  invoiceDate: string | null;
  placeOfSupply: string | null;
  items: BillItem[];
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  cessPaise: number;
  totalPaise: number;
  filing?: "filed" | "not_filed" | "not_checked";
  decision?: "accept" | "reject" | "wait" | null;
  blocked?: boolean; // e.g. bill not in this business's GSTIN
  /** Defaults to the invoice type for its side (SALE / PURCHASE). Delivery challans never enter a return. */
  docType?: DocType | null;
  /** s.17(5): part of this bill's tax that can't be taken as credit (after any override). */
  blockedCreditPaise?: number;
  /** Purchase taxed under reverse charge: the buyer pays this tax in cash (3.1(d)) and may take it as credit. */
  reverseCharge?: boolean;
  /** Supplier credit note accepted in IMS: credit the owner declared they reverse. */
  reversalPaise?: number;
};

const isCreditNote = (b: ReturnBill) => b.docType === "CREDIT_NOTE";
const inReturn = (b: ReturnBill) => b.docType !== "DELIVERY_CHALLAN";

export type Heads = { igst: number; cgst: number; sgst: number; cess: number };
export type Line = Heads & { taxable: number; billIds: string[] };

const zero = (): Line => ({ taxable: 0, igst: 0, cgst: 0, sgst: 0, cess: 0, billIds: [] });
const add = (l: Line, b: ReturnBill, sign = 1) => {
  l.taxable += sign * b.taxablePaise; l.igst += sign * b.igstPaise; l.cgst += sign * b.cgstPaise; l.sgst += sign * b.sgstPaise; l.cess += sign * b.cessPaise;
  l.billIds.push(b.id);
  return l;
};
const taxOf = (b: { igstPaise: number; cgstPaise: number; sgstPaise: number; cessPaise: number }) => b.igstPaise + b.cgstPaise + b.sgstPaise + b.cessPaise;
/** A bill's tax heads scaled by part/whole (rounded per head). */
const scaled = (b: ReturnBill, part: number, whole: number): ReturnBill => {
  const f = (x: number) => (whole ? Math.round((x * part) / whole) : 0);
  return { ...b, taxablePaise: f(b.taxablePaise), igstPaise: f(b.igstPaise), cgstPaise: f(b.cgstPaise), sgstPaise: f(b.sgstPaise), cessPaise: f(b.cessPaise) };
};
const minus = (b: ReturnBill, s: ReturnBill): ReturnBill => ({ ...b, taxablePaise: b.taxablePaise - s.taxablePaise,
  igstPaise: b.igstPaise - s.igstPaise, cgstPaise: b.cgstPaise - s.cgstPaise, sgstPaise: b.sgstPaise - s.sgstPaise, cessPaise: b.cessPaise - s.cessPaise });
const headsOf = (l: Line): Heads => ({ igst: l.igst, cgst: l.cgst, sgst: l.sgst, cess: l.cess });
const floor0 = (h: Heads): Heads => ({ igst: Math.max(0, h.igst), cgst: Math.max(0, h.cgst), sgst: Math.max(0, h.sgst), cess: Math.max(0, h.cess) });

/** Credit to add back this month for a bill (e.g. Rule 37: supplier not paid in 180 days). */
export type Reversal = { billId: string; heads: Heads };

/** Sec 49 / 49A / Rule 88A order: IGST credit first (IGST → CGST → SGST); CGST → CGST → IGST; SGST → SGST → IGST. */
export function setOff(liab: Heads, credit: Heads) {
  const L = { ...liab }, C = { ...credit };
  const spend = (from: keyof Heads, to: keyof Heads) => {
    const x = Math.min(C[from], L[to]);
    C[from] -= x; L[to] -= x;
    return x;
  };
  const used = { igst: 0, cgst: 0, sgst: 0, cess: 0 };
  used.igst += spend("igst", "igst");
  // Rule 88A: leftover IGST credit may go to CGST or SGST in any order, so send it first to where
  // the head's own credit falls short, then (s.49A: IGST credit must be used up first) to the rest.
  const shortC = Math.max(0, L.cgst - C.cgst), shortS = Math.max(0, L.sgst - C.sgst);
  const toC = Math.min(C.igst, shortC); C.igst -= toC; L.cgst -= toC;
  const toS = Math.min(C.igst, shortS); C.igst -= toS; L.sgst -= toS;
  used.igst += toC + toS + spend("igst", "cgst") + spend("igst", "sgst");
  used.cgst += spend("cgst", "cgst") + spend("cgst", "igst");
  used.sgst += spend("sgst", "sgst") + spend("sgst", "igst");
  used.cess += spend("cess", "cess");
  return { cash: L, creditUsed: used, carryForward: C };
}

/**
 * GSTR-3B from a month's bills. Every line keeps the ids of the bills behind it.
 * - Sales (3.1a); a sale-side credit note lowers them.
 * - Reverse-charge purchases (3.1d): paid in cash, never from credit.
 * - Credit (4A) only from filed, not rejected/pending purchase bills, minus any s.17(5) blocked part (4D).
 * - Reversals (4B): accepted supplier credit notes (declared amount) and extra ones such as Rule 37.
 */
export function buildGstr3b(bills: ReturnBill[], extra: { reversals?: Reversal[] } = {}) {
  const outward = zero();
  const rcm = zero();
  const itcAvailable = zero();
  const itcWaiting = zero();
  const itcRejected = zero();
  const itcBlocked = zero();
  const itcReversed = zero();
  const takeCredit = (b: ReturnBill) => {
    const blocked = Math.min(b.blockedCreditPaise ?? 0, taxOf(b));
    if (!blocked) { add(itcAvailable, b); return; }
    const blk = scaled(b, blocked, taxOf(b));
    add(itcBlocked, blk);
    if (blocked < taxOf(b)) add(itcAvailable, minus(b, blk));
  };
  for (const b of bills.filter(inReturn)) {
    if (b.kind === "sale") { add(outward, b, isCreditNote(b) ? -1 : 1); continue; }
    if (isCreditNote(b)) {
      if (b.decision === "accept" && (b.reversalPaise ?? 0) > 0) add(itcReversed, scaled(b, b.reversalPaise!, taxOf(b)));
      continue;
    }
    if (b.blocked || b.decision === "reject") add(itcRejected, b);
    else if (b.reverseCharge) { add(rcm, b); takeCredit(b); }
    else if (b.filing === "filed" && b.decision !== "wait") takeCredit(b);
    else add(itcWaiting, b);
  }
  for (const r of extra.reversals ?? []) {
    itcReversed.igst += r.heads.igst; itcReversed.cgst += r.heads.cgst; itcReversed.sgst += r.heads.sgst; itcReversed.cess += r.heads.cess;
    itcReversed.billIds.push(r.billId);
  }
  const avail = headsOf(itcAvailable), rev = headsOf(itcReversed);
  const netCredit = floor0({ igst: avail.igst - rev.igst, cgst: avail.cgst - rev.cgst, sgst: avail.sgst - rev.sgst, cess: avail.cess - rev.cess });
  const s = setOff(floor0(headsOf(outward)), netCredit);
  const rcmCash = headsOf(rcm);
  const cash = { igst: s.cash.igst + rcmCash.igst, cgst: s.cash.cgst + rcmCash.cgst, sgst: s.cash.sgst + rcmCash.sgst, cess: s.cash.cess + rcmCash.cess };
  const cashTotal = cash.igst + cash.cgst + cash.sgst + cash.cess;
  const waitingTotal = itcWaiting.igst + itcWaiting.cgst + itcWaiting.sgst + itcWaiting.cess;
  return { outward, rcm, itcAvailable, itcWaiting, itcRejected, itcBlocked, itcReversed, netCredit,
    creditUsed: s.creditUsed, carryForward: s.carryForward, cash, cashTotal, waitingTotal };
}

const rateOf = (b: { taxablePaise: number; cgstPaise: number; sgstPaise: number; igstPaise: number }) =>
  b.taxablePaise ? Math.round(((b.cgstPaise + b.sgstPaise + b.igstPaise) / b.taxablePaise) * 10000) / 100 : 0;

export function buildGstr1(bills: ReturnBill[], businessStateCode: string | null) {
  const allSales = bills.filter((b) => b.kind === "sale" && inReturn(b));
  const notes = allSales.filter((b) => (b.docType === "CREDIT_NOTE" || b.docType === "DEBIT_NOTE") && b.partyGstin);
  const sales = allSales.filter((b) => !notes.includes(b));
  const b2b = sales.filter((b) => b.partyGstin);
  const b2cMap = new Map<string, Line & { pos: string; rate: number }>();
  for (const b of sales.filter((x) => !x.partyGstin)) {
    const pos = b.placeOfSupply ?? businessStateCode ?? "00";
    const rate = rateOf(b);
    const k = `${pos}|${rate}`;
    b2cMap.set(k, add(b2cMap.get(k) ?? { ...zero(), pos, rate }, b, isCreditNote(b) ? -1 : 1) as Line & { pos: string; rate: number });
  }
  const hsnMap = new Map<string, { hsn: string; rate: number; taxable: number; billIds: string[] }>();
  for (const b of sales.filter((x) => !isCreditNote(x))) for (const i of b.items) {
    const hsn = i.hsn || "NA"; const rate = i.ratePct ?? rateOf(b);
    const k = `${hsn}|${rate}`;
    const cur = hsnMap.get(k) ?? { hsn, rate, taxable: 0, billIds: [] };
    cur.taxable += i.taxablePaise;
    if (!cur.billIds.includes(b.id)) cur.billIds.push(b.id);
    hsnMap.set(k, cur);
  }
  return {
    b2b: b2b.map((b) => ({ billId: b.id, gstin: b.partyGstin!, name: b.partyName, invoiceNo: b.invoiceNo, invoiceDate: b.invoiceDate,
      pos: b.placeOfSupply ?? b.partyGstin!.slice(0, 2), rate: rateOf(b), taxable: b.taxablePaise, igst: b.igstPaise, cgst: b.cgstPaise,
      sgst: b.sgstPaise, cess: b.cessPaise, total: b.totalPaise })),
    b2cs: [...b2cMap.values()],
    /** Credit/debit notes to registered buyers (GSTR-1 Table 9B). Amounts are positive; `note` says which way. */
    cdnr: notes.map((b) => ({ billId: b.id, gstin: b.partyGstin!, note: b.docType === "CREDIT_NOTE" ? "C" as const : "D" as const,
      noteNo: b.invoiceNo, noteDate: b.invoiceDate, pos: b.placeOfSupply ?? b.partyGstin!.slice(0, 2), rate: rateOf(b), taxable: b.taxablePaise,
      igst: b.igstPaise, cgst: b.cgstPaise, sgst: b.sgstPaise, cess: b.cessPaise, total: b.totalPaise })),
    hsn: [...hsnMap.values()],
  };
}

/** Net tax heads reported in GSTR-1: B2B + B2C + debit notes − credit notes. */
export function gstr1Heads(g1: ReturnType<typeof buildGstr1>): Heads {
  const h: Heads = { igst: 0, cgst: 0, sgst: 0, cess: 0 };
  const put = (x: Heads, s: number) => { h.igst += s * x.igst; h.cgst += s * x.cgst; h.sgst += s * x.sgst; h.cess += s * x.cess; };
  for (const x of g1.b2b) put(x, 1);
  for (const x of g1.b2cs) put(x, 1);
  for (const x of g1.cdnr) put(x, x.note === "C" ? -1 : 1);
  return h;
}

/** Portal upload JSON for GSTR-1 (offline tool format). Amounts in rupees. */
export function gstr1PortalJson(gstin: string, period: string, g1: ReturnType<typeof buildGstr1>) {
  const r = (p: number) => Math.round(p) / 100;
  const fp = `${period.slice(5, 7)}${period.slice(0, 4)}`;
  const ddmmyyyy = (d: string | null) => (d ? `${d.slice(8, 10)}-${d.slice(5, 7)}-${d.slice(0, 4)}` : "");
  const byCtin = new Map<string, typeof g1.b2b>();
  for (const x of g1.b2b) byCtin.set(x.gstin, [...(byCtin.get(x.gstin) ?? []), x]);
  return {
    gstin, fp, version: "GST3.2",
    b2b: [...byCtin.entries()].map(([ctin, invs]) => ({
      ctin,
      inv: invs.map((i) => ({
        inum: i.invoiceNo, idt: ddmmyyyy(i.invoiceDate), val: r(i.total), pos: i.pos, rchrg: "N", inv_typ: "R",
        itms: [{ num: 1, itm_det: { txval: r(i.taxable), rt: i.rate, iamt: r(i.igst), camt: r(i.cgst), samt: r(i.sgst), csamt: r(i.cess) } }],
      })),
    })),
    b2cs: g1.b2cs.map((x) => ({
      sply_ty: x.igst > 0 ? "INTER" : "INTRA", pos: x.pos, typ: "OE", rt: x.rate, txval: r(x.taxable),
      iamt: r(x.igst), camt: r(x.cgst), samt: r(x.sgst), csamt: r(x.cess),
    })),
    cdnr: [...new Set(g1.cdnr.map((x) => x.gstin))].map((ctin) => ({
      ctin,
      nt: g1.cdnr.filter((x) => x.gstin === ctin).map((x) => ({
        ntty: x.note, nt_num: x.noteNo, nt_dt: ddmmyyyy(x.noteDate), val: r(x.total), pos: x.pos, rchrg: "N", inv_typ: "R",
        itms: [{ num: 1, itm_det: { txval: r(x.taxable), rt: x.rate, iamt: r(x.igst), camt: r(x.cgst), samt: r(x.sgst), csamt: r(x.cess) } }],
      })),
    })),
    hsn: { data: g1.hsn.map((h, n) => ({ num: n + 1, hsn_sc: h.hsn, rt: h.rate, txval: r(h.taxable) })) },
  };
}
