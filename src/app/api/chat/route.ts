import { and, asc, eq, gt, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, t } from "@/db";
import type { Lang } from "@/db/schema";
import { sessionUser, createSession } from "@/lib/session";
import { putFile } from "@/lib/storage";
import { handleInbound } from "@/engine";
import { after } from "next/server";
import type { Inbound } from "@/channels/types";

export const maxDuration = 60;
const LIMIT_PER_HOUR = 40;

/** The web chat: same engine as WhatsApp and Telegram. Visitors without an account get a private guest session. */
export async function POST(req: Request) {
  const form = await req.formData();
  let user = await sessionUser();
  if (!user) {
    const lang = (["en", "hi", "kn"].includes(String(form.get("lang"))) ? form.get("lang") : "en") as Lang;
    [user] = await db.insert(t.users).values({ lang, role: "owner", name: null }).returning();
    await createSession(user.id);
    await db.insert(t.conversations).values({ userId: user.id, state: { step: "consent" } });
  }
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(t.chatMessages)
    .where(and(eq(t.chatMessages.userId, user.id), eq(t.chatMessages.direction, "in"), gt(t.chatMessages.createdAt, new Date(Date.now() - 3600_000))));
  if (n >= LIMIT_PER_HOUR) return Response.json({ error: "slow_down" }, { status: 429 });

  const inb: Inbound = { channel: "web", messageId: `web-${nanoid()}`, from: { webUserId: user.id }, kind: "text" };
  const file = form.get("file");
  const text = form.get("text"), buttonId = form.get("buttonId");
  if (file instanceof File && file.size) {
    if (file.size > 12 * 1024 * 1024) return Response.json({ error: "too_big" }, { status: 413 });
    const key = `uploads/${user.id}/${nanoid()}-${file.name.replace(/[^\w.-]/g, "_").slice(-60)}`;
    await putFile(key, Buffer.from(await file.arrayBuffer()), file.type || "application/octet-stream");
    inb.kind = file.type.startsWith("audio/") ? "audio" : file.type.startsWith("image/") ? "image" : "document";
    inb.media = { channel: "web", id: key, mime: file.type, filename: file.name };
  } else if (typeof buttonId === "string" && buttonId) { inb.kind = "button"; inb.buttonId = buttonId; }
  else if (typeof text === "string" && text.trim()) inb.text = text.trim().slice(0, 2000);
  else return Response.json({ error: "empty" }, { status: 400 });

  // A first visit with no consent yet starts at the consent step in the chosen language.
  const conv = await db.query.conversations.findFirst({ where: eq(t.conversations.userId, user.id) });
  if (!user.consentAt && !conv) await db.insert(t.conversations).values({ userId: user.id, state: { step: "consent" } });
  after(() => handleInbound(inb).catch((e) => console.error("web chat", e)));
  return Response.json({ ok: true });
}

export async function GET(req: Request) {
  const user = await sessionUser();
  if (!user) return Response.json({ messages: [], user: null });
  const after = new URL(req.url).searchParams.get("after");
  const rows = await db.query.chatMessages.findMany({
    where: after ? and(eq(t.chatMessages.userId, user.id), gt(t.chatMessages.createdAt, new Date(after))) : eq(t.chatMessages.userId, user.id),
    orderBy: asc(t.chatMessages.createdAt), limit: 200,
  });
  return Response.json({ messages: rows.map((r) => ({ id: r.id, dir: r.direction, body: r.body, at: r.createdAt })), user: { lang: user.lang, onboarded: !!user.consentAt } });
}
