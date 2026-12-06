import type { buildGstr3b, Heads } from "./returns";

export type PortalBox = Heads & {
  /** GSTR-3B table on the portal, e.g. "3.1(a)", "4A(5)". */
  box: "3.1(a)" | "3.1(d)" | "4A(3)" | "4A(5)" | "4B(1)" | "4B(2)";
  /** Taxable value, only for the 3.1 rows (the 4A/4B rows have tax heads only). */
  taxable?: number;
};

const heads = (l: Heads): Heads => ({ igst: l.igst, cgst: l.cgst, sgst: l.sgst, cess: l.cess });
const op = (a: Heads, b: Heads, s: 1 | -1): Heads => ({ igst: a.igst + s * b.igst, cgst: a.cgst + s * b.cgst, sgst: a.sgst + s * b.sgst, cess: a.cess + s * b.cess });
const nonZero = (h: Heads) => !!(h.igst || h.cgst || h.sgst || h.cess);

/**
 * Lekha's GSTR-3B mapped onto the boxes the owner types into on gst.gov.in (all amounts in paise).
 * The portal's Table 4 wants gross credit in 4A and the blocked/reversed parts in 4B:
 * - 4A(3) credit on reverse-charge purchases; 4A(5) every other credit, blocked part included.
 * - 4B(1) s.17(5) blocked credit; 4B(2) other reversals (Rule 37, accepted supplier credit notes).
 * So 4A − 4B equals Lekha's net credit. Optional rows are left out when they are zero; 3.1(a) and 4A(5) always show.
 */
export function portalBoxes(g: ReturnType<typeof buildGstr3b>): PortalBox[] {
  const rcm = heads(g.rcm);
  const gross = op(heads(g.itcAvailable), heads(g.itcBlocked), 1);
  const other = op(gross, rcm, -1);
  const out: PortalBox[] = [{ box: "3.1(a)", taxable: g.outward.taxable, ...heads(g.outward) }];
  if (nonZero(rcm)) out.push({ box: "3.1(d)", taxable: g.rcm.taxable, ...rcm }, { box: "4A(3)", ...rcm });
  out.push({ box: "4A(5)", ...other });
  if (nonZero(heads(g.itcBlocked))) out.push({ box: "4B(1)", ...heads(g.itcBlocked) });
  if (nonZero(heads(g.itcReversed))) out.push({ box: "4B(2)", ...heads(g.itcReversed) });
  return out;
}

/** Plain rupees with two decimals and no commas or ₹: what the portal's number boxes accept. */
export const portalAmount = (paise: number) => (Math.round(paise) / 100).toFixed(2);
