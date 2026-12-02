import { and, eq, gt, isNull } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { db, t } from "@/db";

const urlToken = customAlphabet("abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", 22);
export const shortCode = customAlphabet("0123456789", 4);

type Kind = (typeof t.tokens.$inferInsert)["kind"];

export async function makeToken(kind: Kind, opts: { minutes: number; userId?: string; businessId?: string; refId?: string; code?: string }) {
  const token = urlToken();
  await db.insert(t.tokens).values({ token, kind, userId: opts.userId, businessId: opts.businessId, refId: opts.refId, code: opts.code,
    expiresAt: new Date(Date.now() + opts.minutes * 60_000) });
  return token;
}

export async function findToken(kind: Kind, token: string) {
  return db.query.tokens.findFirst({ where: and(eq(t.tokens.token, token), eq(t.tokens.kind, kind), gt(t.tokens.expiresAt, new Date())) });
}

export async function findLoginByCode(code: string) {
  return db.query.tokens.findFirst({ where: and(eq(t.tokens.code, code), eq(t.tokens.kind, "web_login"), gt(t.tokens.expiresAt, new Date()), isNull(t.tokens.userId)) });
}
