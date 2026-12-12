/**
 * What a business told us about itself. Every compliance Lekha shows comes from these answers plus the GST details
 * it already has (State, filing frequency). Nothing is guessed: an unanswered business sees the setup questions.
 */
export type Entity = "proprietor" | "partnership" | "llp" | "company";
export type Staff = "0" | "1_9" | "10_19" | "20_plus";
export type GstScheme = "regular" | "composition" | "none";
export type Food = "none" | "registration" | "state" | "central";
export type Turnover = "upto_2cr" | "2cr_5cr" | "5cr_10cr" | "above_10cr";

export type Profile = {
  entity: Entity;
  staff: Staff;
  gst: GstScheme;
  food: Food;
  turnover: Turnover;
  /** Deducts TDS (has a TAN): pays rent, contractors, professionals or salaries above the limit. */
  tds: boolean;
  /** Imports or exports (has an IEC). */
  trade: boolean;
  /** Runs a factory (manufacturing with power and workers). */
  factory: boolean;
  /** Licensed food manufacturer, processor, repacker, relabeller, or importer (Form D-1 applies; canteens/restaurants leave false). */
  foodManufacturer?: boolean;
};

export const ENTITIES: Entity[] = ["proprietor", "partnership", "llp", "company"];
export const STAFF: Staff[] = ["0", "1_9", "10_19", "20_plus"];
export const GST_SCHEMES: GstScheme[] = ["regular", "composition", "none"];
export const FOODS: Food[] = ["none", "registration", "state", "central"];
export const TURNOVERS: Turnover[] = ["upto_2cr", "2cr_5cr", "5cr_10cr", "above_10cr"];

export const LICENCE_KINDS = ["fssai", "shops", "trade", "factory", "pollution", "fire", "drug", "legal_metrology", "other"] as const;
export type LicenceKind = (typeof LICENCE_KINDS)[number];

/** People on payroll, at least. */
export const staffAtLeast = (p: Profile, n: number) => ({ "0": 0, "1_9": 1, "10_19": 10, "20_plus": 20 })[p.staff] >= n;
/** Turnover above ₹N crore (N = 2, 5 or 10). */
export const turnoverAbove = (p: Profile, crore: 2 | 5 | 10) =>
  TURNOVERS.indexOf(p.turnover) >= ({ 2: 1, 5: 2, 10: 3 } as const)[crore];

/** Parses untrusted input (a form) into a Profile, or null if anything is missing or unknown. */
export function parseProfile(v: Record<string, unknown>): Profile | null {
  const pick = <T extends string>(x: unknown, all: readonly T[]) => (all.includes(x as T) ? (x as T) : null);
  const entity = pick(v.entity, ENTITIES), staff = pick(v.staff, STAFF), gst = pick(v.gst, GST_SCHEMES);
  const food = pick(v.food, FOODS), turnover = pick(v.turnover, TURNOVERS);
  if (!entity || !staff || !gst || !food || !turnover) return null;
  const yes = (x: unknown) => x === true || x === "on" || x === "true" || x === "1";
  return {
    entity, staff, gst, food, turnover,
    tds: yes(v.tds), trade: yes(v.trade), factory: yes(v.factory), foodManufacturer: yes(v.foodManufacturer),
  };
}
