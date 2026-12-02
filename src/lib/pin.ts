import crypto from "node:crypto";

/** Owner PINs: 4 or 6 digits, stored as scrypt "salt:hash" (never the PIN itself). */
export const validPin = (pin: string) => /^(\d{4}|\d{6})$/.test(pin);

export function hashPin(pin: string, salt = crypto.randomBytes(8).toString("hex")) {
  return `${salt}:${crypto.scryptSync(pin, salt, 32).toString("hex")}`;
}

export function checkPin(pin: string, stored: string | null | undefined) {
  if (!stored || !validPin(pin)) return false;
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const h = crypto.scryptSync(pin, salt, 32).toString("hex");
  return h.length === hash.length && crypto.timingSafeEqual(Buffer.from(h), Buffer.from(hash));
}

/**
 * A JanAI Café visit pass: proof that the owner entered their PIN at `v` for this operator and business.
 * HMAC-signed, so the server needs no storage; it covers capturing/uploading bills (also when they sync after
 * going offline). Confirming, sending or filing always asks the PIN again.
 */
export type VisitGrant = { op: string; biz: string; owner: string; v: number; exp: number };
const b64 = (s: string) => Buffer.from(s).toString("base64url");
const sig = (body: string, secret: string) => crypto.createHmac("sha256", secret).update(body).digest("base64url");

export function signGrant(g: VisitGrant, secret: string) {
  const body = b64(JSON.stringify(g));
  return `${body}.${sig(body, secret)}`;
}

export function verifyGrant(token: string | null | undefined, secret: string, now = Date.now()): VisitGrant | null {
  if (!token) return null;
  const [body, s] = token.split(".");
  if (!body || !s) return null;
  const want = sig(body, secret);
  if (want.length !== s.length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(s))) return null;
  try {
    const g = JSON.parse(Buffer.from(body, "base64url").toString()) as VisitGrant;
    return g.exp > now ? g : null;
  } catch { return null; }
}
