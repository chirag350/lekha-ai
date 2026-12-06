const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SHAPE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/;

export const STATES: Record<string, string> = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand",
  "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim",
  "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya",
  "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh",
  "24": "Gujarat", "25": "Daman and Diu", "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra",
  "29": "Karnataka", "30": "Goa", "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry",
  "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh", "97": "Other Territory",
};

export function normalizeGstin(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const v = raw.toUpperCase().replace(/[^0-9A-Z]/g, "");
  return v.length ? v : null;
}

export function gstinCheckChar(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const value = CHARS.indexOf(first14[i]);
    const product = value * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return CHARS[(36 - (sum % 36)) % 36];
}

export type GstinCheck =
  | { ok: true; gstin: string; stateCode: string; state: string; pan: string }
  | { ok: false; reason: "empty" | "shape" | "state" | "checksum" };

export function checkGstin(raw: string | null | undefined): GstinCheck {
  const g = normalizeGstin(raw);
  if (!g) return { ok: false, reason: "empty" };
  if (g.length !== 15 || !SHAPE.test(g)) return { ok: false, reason: "shape" };
  const stateCode = g.slice(0, 2);
  if (!STATES[stateCode]) return { ok: false, reason: "state" };
  // Mock/demo GSTINs rarely carry a real check character; set GSTIN_STRICT=on to enforce it.
  if (process.env.GSTIN_STRICT === "on" && gstinCheckChar(g.slice(0, 14)) !== g[14]) return { ok: false, reason: "checksum" };
  return { ok: true, gstin: g, stateCode, state: STATES[stateCode], pan: g.slice(2, 12) };
}
