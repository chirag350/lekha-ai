/**
 * CGST Act s.17(5) — blocked tax credit. Accepting a bill in IMS does NOT make its credit eligible.
 * Categories are checked in order, so vehicle upkeep is tested before the vehicle itself.
 * This is a deterministic first pass on item descriptions and HSN/SAC codes. A hit excludes that item's
 * credit unless the Owner or Accountant claims a legal exception and writes the reason.
 */
import type { BillItem } from "@/db/schema";

export type BlockedCode =
  | "MOTOR_VEHICLE" | "VEHICLE_UPKEEP" | "FOOD_CATERING" | "BEAUTY_HEALTH_INSURANCE" | "CLUB_FITNESS"
  | "EMPLOYEE_TRAVEL" | "CONSTRUCTION" | "PERSONAL_USE" | "LOST_GIFT_SAMPLE";

type Category = { code: BlockedCode; citation: string; words: RegExp; hsn?: string[]; exception: string };

export const BLOCKED_CATEGORIES: Category[] = [
  { code: "VEHICLE_UPKEEP", citation: "CGST Act s.17(5)(ab)",
    words: /\b(car|vehicle|motor)\b.*\b(service|servicing|repair|insurance|maintenance)\b|\bmotor insurance\b/i, hsn: ["998714", "997134"],
    exception: "Same exceptions as for the vehicle itself, or the business is an insurer/manufacturer of such vehicles" },
  { code: "MOTOR_VEHICLE", citation: "CGST Act s.17(5)(a)",
    words: /\b(motor ?car|car|sedan|suv|hatchback|jeep|passenger vehicle)\b/i, hsn: ["8703"],
    exception: "Vehicle seats more than 13, or is used to sell vehicles, carry passengers, or teach driving" },
  { code: "FOOD_CATERING", citation: "CGST Act s.17(5)(b)(i)",
    words: /\b(food|meals?|lunch|dinner|breakfast|restaurant|cater(ing|er)|beverages?|snacks|tiffin|thali|biryani)\b/i,
    hsn: ["996331", "996332", "996333", "996334", "996337"],
    exception: "Bought to make the same kind of supply to customers, or required by law for employees" },
  { code: "BEAUTY_HEALTH_INSURANCE", citation: "CGST Act s.17(5)(b)(i)",
    words: /\b(beauty|salon|spa|cosmetic surgery|plastic surgery|life insurance|health insurance|mediclaim)\b/i,
    exception: "Bought to make the same kind of supply to customers, or required by law for employees" },
  { code: "CLUB_FITNESS", citation: "CGST Act s.17(5)(b)(ii)",
    words: /\b(club membership|membership of (a )?club|gym|fitness|health club)\b/i,
    exception: "Required by law for employees" },
  { code: "EMPLOYEE_TRAVEL", citation: "CGST Act s.17(5)(b)(iii)",
    words: /\b(holiday package|vacation|leave travel|ltc|tour package)\b/i,
    exception: "Required by law for employees" },
  { code: "CONSTRUCTION", citation: "CGST Act s.17(5)(c) and (d)",
    words: /\b(works contract|construction (work|service)|civil work|building construction)\b/i, hsn: ["9954"],
    exception: "Plant and machinery, or the business itself supplies works contracts" },
  { code: "PERSONAL_USE", citation: "CGST Act s.17(5)(g)",
    words: /\b(personal use|for home|household use)\b/i,
    exception: "Actually used for the business" },
  { code: "LOST_GIFT_SAMPLE", citation: "CGST Act s.17(5)(h)",
    words: /\b(free samples?|gifts?|written off|lost|stolen|destroyed)\b/i,
    exception: "Goods are for sale (e.g. gift items stocked as merchandise)" },
];

export type BlockedHit = { itemIndex: number; code: BlockedCode; citation: string; exception: string; matchedOn: "hsn" | "words" };

/** Flags items that look like blocked credit. Returns nothing for items with no match; never guesses beyond the list. */
export function classifyBlocked(items: Pick<BillItem, "description" | "hsn">[]): BlockedHit[] {
  const hits: BlockedHit[] = [];
  items.forEach((item, itemIndex) => {
    const hsn = (item.hsn ?? "").replace(/\D/g, "");
    for (const c of BLOCKED_CATEGORIES) {
      // Only when the printed code is at least as specific as the listed prefix (SAC 9963 alone also covers hotel rooms).
      const byHsn = hsn.length >= 4 && c.hsn?.some((p) => hsn.startsWith(p));
      const byWords = c.words.test(item.description ?? "");
      if (byHsn || byWords) {
        hits.push({ itemIndex, code: c.code, citation: c.citation, exception: c.exception, matchedOn: byHsn ? "hsn" : "words" });
        break;
      }
    }
  });
  return hits;
}

export type BlockedOverride = { itemIndex: number; reason: string; by: string };
/** An override must give a real reason (at least 10 characters of text). */
export const validOverrideReason = (reason: string) => reason.trim().length >= 10;

/**
 * Tax credit kept out of the return because of s.17(5). Per item: taxable × rate when the rate is printed,
 * otherwise the item's share of the bill's tax by taxable value. Overridden items count as eligible.
 */
export function blockedCredit(
  bill: { items: BillItem[]; taxPaise: number },
  hits: BlockedHit[],
  overrides: BlockedOverride[] = [],
): number {
  const overridden = new Set(overrides.filter((o) => validOverrideReason(o.reason)).map((o) => o.itemIndex));
  const taxableTotal = bill.items.reduce((a, i) => a + i.taxablePaise, 0);
  let blocked = 0;
  for (const h of new Set(hits.map((x) => x.itemIndex))) {
    if (overridden.has(h)) continue;
    const it = bill.items[h];
    if (!it) continue;
    blocked += it.ratePct != null
      ? Math.round((it.taxablePaise * it.ratePct) / 100)
      : taxableTotal ? Math.round((bill.taxPaise * it.taxablePaise) / taxableTotal) : 0;
  }
  return Math.min(blocked, bill.taxPaise);
}
