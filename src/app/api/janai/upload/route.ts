import { and, asc, eq, gt } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, t } from "@/db";
import type { Inbound } from "@/channels/types";
import { sessionUser } from "@/lib/session";
import { putFile } from "@/lib/storage";
import { currentVisit, asOwner, receipt } from "@/lib/assist";
import { audit } from "@/engine/ctx";
import { handleInbound } from "@/engine";

export const maxDuration = 60;

/**
 * JanAI Café assisted upload: a bill photo, PDF or the owner's voice note, captured by the operator with the owner
 * present. Needs the visit pass (owner verified with their PIN, within 12 hours) — also when an offline-queued
 * upload syncs later. Goes through the same engine as WhatsApp, as the owner; every audit row names the operator.
 */
export async function POST(req: Request) {
  const op = await sessionUser();
  if (!op || op.role !== "janai_operator") return Response.json({ error: "operator" }, { status: 401 });
  const form = await req.formData();
  const businessId = String(form.get("businessId") ?? "");
  const v = await currentVisit(op.id, businessId);
  if (!v) return Response.json({ error: "visit" }, { status: 401 });
  if (!v.biz.assistedConsentAt) return Response.json({ error: "consent" }, { status: 403 });
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return Response.json({ error: "empty" }, { status: 400 });
  if (file.size > 12 * 1024 * 1024) return Response.json({ error: "too_big" }, { status: 413 });
  if (!/^(image\/|application\/pdf|audio\/)/.test(file.type)) return Response.json({ error: "type" }, { status: 415 });

  const started = new Date();
  const key = `uploads/${v.owner.id}/${nanoid()}-${file.name.replace(/[^\w.-]/g, "_").slice(-60)}`;
  await putFile(key, Buffer.from(await file.arrayBuffer()), file.type);
  const kind = file.type.startsWith("audio/") ? "audio" : file.type.startsWith("image/") ? "image" : "document";
  const inb: Inbound = { channel: "web", messageId: `janai-${nanoid()}`, from: { webUserId: v.owner.id }, kind, media: { channel: "web", id: key, mime: file.type, filename: file.name } };
  await asOwner(op.id, v, async () => {
    await audit(businessId, op.id, "janai.upload", { kind, size: file.size, queuedAt: String(form.get("queuedAt") ?? "") || null });
    await handleInbound(inb);
  });
  const replies = await db.query.chatMessages.findMany({ where: and(eq(t.chatMessages.userId, v.owner.id), eq(t.chatMessages.direction, "out"), gt(t.chatMessages.createdAt, started)),
    orderBy: asc(t.chatMessages.createdAt), limit: 12 });
  await receipt(v.owner, op, kind === "audio" ? "janai_r_voice" : "janai_r_upload");
  return Response.json({ ok: true, replies: replies.map((r) => (r.body as { text?: string }).text).filter(Boolean) });
}
