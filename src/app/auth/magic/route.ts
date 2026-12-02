import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { findToken } from "@/lib/tokens";
import { createSession } from "@/lib/session";
import { env } from "@/lib/env";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const tok = await findToken("web_login", u.searchParams.get("t") ?? "");
  const next = u.searchParams.get("next") ?? "/app";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/app";
  if (!tok?.userId || tok.usedAt) return Response.redirect(`${env.APP_URL}/login?expired=1`, 303);
  await db.update(t.tokens).set({ usedAt: new Date() }).where(eq(t.tokens.token, tok.token));
  await createSession(tok.userId);
  return Response.redirect(`${env.APP_URL}${safeNext}`, 303);
}
