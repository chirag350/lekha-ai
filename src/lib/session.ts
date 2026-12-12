import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db, t } from "@/db";
import { makeToken } from "./tokens";

const COOKIE = "lekha_s";

export async function createSession(userId: string) {
  const token = await makeToken("web_session", { minutes: 30 * 24 * 60, userId });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 30 * 24 * 3600 });
}

export async function sessionUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ user: t.users })
    .from(t.tokens)
    .innerJoin(t.users, eq(t.users.id, t.tokens.userId))
    .where(and(eq(t.tokens.token, token), eq(t.tokens.kind, "web_session"), gt(t.tokens.expiresAt, new Date())))
    .limit(1);
  return row?.user ?? null;
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(t.tokens).where(eq(t.tokens.token, token));
  jar.delete(COOKIE);
}

/** The Business the user may see: their own, or (for accountants) one linked to them. */
export async function businessFor(user: { id: string; role: string }, businessId?: string | null) {
  if (user.role === "owner") return (await db.query.businesses.findFirst({ where: eq(t.businesses.ownerId, user.id) })) ?? null;
  if (!businessId) return null;
  const link = await db.query.accountantLinks.findFirst({ where: (l, { and, eq }) => and(eq(l.accountantId, user.id), eq(l.businessId, businessId)) });
  return link ? (await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) })) ?? null : null;
}
