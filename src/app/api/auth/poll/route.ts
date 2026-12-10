import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { findToken } from "@/lib/tokens";
import { createSession } from "@/lib/session";

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const tok = await findToken("web_login", token);
  if (!tok) return Response.json({ status: "expired" });
  if (!tok.userId || tok.usedAt) return Response.json({ status: "waiting" });
  await db.update(t.tokens).set({ usedAt: new Date() }).where(eq(t.tokens.token, token));
  await createSession(tok.userId);
  const user = await db.query.users.findFirst({ where: eq(t.users.id, tok.userId) });
  return Response.json({ status: "ok", next: user?.role === "janai_operator" ? "/janai" : "/app" });
}
