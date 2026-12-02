import { daysBetween } from "./period";

/** Rule 138: an e-way bill is needed when the consignment value exceeds ₹50,000. */
export const EWAY_LIMIT_PAISE = 50_000_00;
/** GSTN advisory (17 Dec 2024), w.e.f. 1 Jan 2025: no e-way bill for a base document dated more than 180 days ago. */
export const EWB_BASE_DOC_MAX_DAYS = 180;
/** Same advisory: validity can be extended only up to 360 days from the original generation. */
export const EWB_MAX_LIFE_DAYS = 360;
/** Our own early warning: from day 355 we tell the owner the 360-day ceiling is close. */
export const EWB_LIFE_WARN_DAYS = 355;
/** Rule 138(3) proviso: Part-B (vehicle) not needed for intra-state movement up to 50 km. Part-A is still needed. */
export const PART_B_EXEMPT_KM = 50;
/** Rule 138(10) proviso: extension may be asked 8 hours before or 8 hours after expiry. */
export const EXTENSION_WINDOW_MS = 8 * 3600_000;

const DAY_MS = 86_400_000;
const IST = 5.5 * 3600_000;

export type Consignment = {
  kind: string | null;
  totalPaise: number;
  interState?: boolean;
  /** Goods sent to a job worker (Rule 138(1) proviso: inter-state job work needs an e-way bill at any value). */
  jobWork?: boolean;
};

export const needsEwayBill = (b: Consignment) =>
  (b.jobWork === true && b.interState === true) || (b.kind === "sale" && b.totalPaise > EWAY_LIMIT_PAISE);

/** Part-A is always needed; Part-B only when the move is inter-state or over 50 km. */
export const partBRequired = (o: { interState: boolean; distanceKm: number }) =>
  o.interState || o.distanceKm > PART_B_EXEMPT_KM;

/**
 * Rule 138(10): 1 day for the first 200 km, plus 1 day for every further 200 km or part of it.
 * Over-dimensional cargo (ODC): 1 day per 20 km or part of it.
 */
export const validityDays = (distanceKm: number, odc = false) => {
  const per = odc ? 20 : 200;
  return Math.max(1, Math.ceil(Math.max(distanceKm, 1) / per));
};

/**
 * Validity starts when Part-B (vehicle number) is first entered, not when Part-A is made.
 * Each "day" ends at midnight of the next day (Explanation 2 to Rule 138(10)):
 * returns 23:59:59 IST on (Part-B date in IST + days).
 */
export function validUntil(partBAt: Date, distanceKm: number, odc = false): Date {
  const local = new Date(partBAt.getTime() + IST);
  const y = local.getUTCFullYear(), m = local.getUTCMonth(), d = local.getUTCDate();
  const endLocal = Date.UTC(y, m, d + validityDays(distanceKm, odc), 23, 59, 59);
  return new Date(endLocal - IST);
}

/** 180-day base document limit (w.e.f. 1 Jan 2025). Dates are YYYY-MM-DD. */
export function baseDocCheck(docDate: string, today: string): { ok: boolean; ageDays: number; maxDays: number } {
  const ageDays = daysBetween(docDate, today);
  return { ok: ageDays <= EWB_BASE_DOC_MAX_DAYS, ageDays, maxDays: EWB_BASE_DOC_MAX_DAYS };
}

export type ExpiryStage = "ok" | "extend_now" | "expired_can_extend" | "expired";
/** Where an e-way bill stands against the 8-hour before/after extension window. */
export function expiryStage(validUntilAt: Date, now: Date): ExpiryStage {
  const left = validUntilAt.getTime() - now.getTime();
  if (left > EXTENSION_WINDOW_MS) return "ok";
  if (left > 0) return "extend_now";
  if (left >= -EXTENSION_WINDOW_MS) return "expired_can_extend";
  return "expired";
}

/** Age of an e-way bill against the 360-day ceiling: "warn" from day 355, "capped" from day 360. */
export function lifeStage(generatedAt: Date, now: Date): "ok" | "warn" | "capped" {
  const age = now.getTime() - generatedAt.getTime();
  if (age >= EWB_MAX_LIFE_DAYS * DAY_MS) return "capped";
  return age >= EWB_LIFE_WARN_DAYS * DAY_MS ? "warn" : "ok";
}

export type ExtensionResult =
  | { ok: true; newValidUntil: Date; capped: boolean; nearLifeCap: boolean }
  | { ok: false; reason: "too_early" | "too_late" | "life_cap" };

/**
 * Can this e-way bill be extended now, and to when? New validity is worked out from the time of extension
 * for the distance still left, and never past 360 days from the original generation.
 */
export function extensionCheck(o: {
  generatedAt: Date; validUntil: Date; now: Date; remainingKm: number; odc?: boolean;
}): ExtensionResult {
  const stage = expiryStage(o.validUntil, o.now);
  if (stage === "ok") return { ok: false, reason: "too_early" };
  if (stage === "expired") return { ok: false, reason: "too_late" };
  const cap = new Date(o.generatedAt.getTime() + EWB_MAX_LIFE_DAYS * DAY_MS);
  if (lifeStage(o.generatedAt, o.now) === "capped") return { ok: false, reason: "life_cap" };
  const nearLifeCap = lifeStage(o.generatedAt, o.now) === "warn";
  const next = validUntil(o.now, o.remainingKm, o.odc);
  return next > cap ? { ok: true, newValidUntil: cap, capped: true, nearLifeCap } : { ok: true, newValidUntil: next, capped: false, nearLifeCap };
}

const VEHICLE = /^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{4}$/;
const BHARAT = /^[0-9]{2}BH[0-9]{4}[A-Z]{1,2}$/;
export function normalizeVehicle(raw: string): string | null {
  const v = raw.toUpperCase().replace(/[^0-9A-Z]/g, "");
  return VEHICLE.test(v) || BHARAT.test(v) ? v : null;
}
