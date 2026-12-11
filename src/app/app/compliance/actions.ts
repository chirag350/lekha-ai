"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, t } from "@/db";
import { requireOwner } from "@/lib/guard";
import { audit } from "@/engine/ctx";
import { handleInbound } from "@/engine";
import { getFile, putFile, deletePrefix } from "@/lib/storage";
import { parseProfile, LICENCE_KINDS, type LicenceKind } from "@/compliance/profile";
import { syncTasks } from "@/compliance/tasks";
import { ensureInboxCode } from "@/compliance/setup";
import { normEmail, validEmail } from "@/compliance/mail";
import { addMailByHand, inboxReady, pollInbox, processMail } from "@/compliance/inbox";
import { CUSTOM, MAIL } from "@/compliance/library";

const refresh = () => revalidatePath("/app", "layout");

export async function saveProfile(form: FormData) {
  const { user, business } = await requireOwner();
  const p = parseProfile(Object.fromEntries(form));
  if (!p) return { error: "missing" as const };
  const [biz] = await db.update(t.businesses).set({ complianceProfile: p }).where(eq(t.businesses.id, business.id)).returning();
  await ensureInboxCode(biz.id);
  await syncTasks(biz);
  await audit(biz.id, user.id, "compliance.profile", { ...p }, { verification: "session" });
  refresh();
  return { ok: true as const };
}

export async function setTaskStatus(id: string, status: "done" | "not_needed" | "open") {
  const { user, business } = await requireOwner();
  const task = await db.query.complianceTasks.findFirst({ where: and(eq(t.complianceTasks.id, id), eq(t.complianceTasks.businessId, business.id)) });
  if (!task) return;
  await db.update(t.complianceTasks).set(status === "open"
    ? { status, doneAt: null, doneBy: null, doneVia: null }
    : { status, doneAt: new Date(), doneBy: user.id, doneVia: "person" }).where(eq(t.complianceTasks.id, id));
  await audit(business.id, user.id, `compliance.task_${status}`, { taskId: id, code: task.code, periodKey: task.periodKey }, { verification: "session" });
  refresh();
}

export async function addCustomTask(form: FormData) {
  const { user, business } = await requireOwner();
  const title = String(form.get("title") ?? "").trim().slice(0, 120);
  const dueDate = String(form.get("dueDate") ?? "").trim();
  if (title.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(Date.parse(dueDate))) {
    return { error: "bad" as const };
  }
  const [task] = await db.insert(t.complianceTasks).values({
    businessId: business.id, code: CUSTOM, periodKey: `CUSTOM:${nanoid(8)}`, dueDate, title,
  }).returning();
  await audit(business.id, user.id, "compliance.task_added", { taskId: task.id, dueDate }, { verification: "session" });
  refresh();
  return { ok: true as const };
}

export async function rescheduleTask(id: string, dueDate: string) {
  const { user, business } = await requireOwner();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(Date.parse(dueDate))) return { error: "bad" as const };
  const task = await db.query.complianceTasks.findFirst({ where: and(eq(t.complianceTasks.id, id), eq(t.complianceTasks.businessId, business.id)) });
  if (!task || (task.code !== CUSTOM && task.code !== MAIL)) return { error: "bad" as const };
  await db.update(t.complianceTasks).set({ dueDate, alertStage: null }).where(eq(t.complianceTasks.id, id));
  await audit(business.id, user.id, "compliance.task_rescheduled", { taskId: id, dueDate }, { verification: "session" });
  refresh();
  return { ok: true as const };
}

export async function deleteCustomTask(id: string) {
  const { user, business } = await requireOwner();
  const task = await db.query.complianceTasks.findFirst({ where: and(eq(t.complianceTasks.id, id), eq(t.complianceTasks.businessId, business.id)) });
  if (!task || task.code !== CUSTOM) return;
  await db.delete(t.complianceTasks).where(eq(t.complianceTasks.id, id));
  await audit(business.id, user.id, "compliance.task_deleted", { taskId: id }, { verification: "session" });
  refresh();
}

export async function toggleReminders(paused: boolean) {
  const { user, business } = await requireOwner();
  await db.update(t.businesses).set({ remindersPaused: paused }).where(eq(t.businesses.id, business.id));
  await audit(business.id, user.id, paused ? "compliance.reminders_paused" : "compliance.reminders_resumed", {}, { verification: "session" });
  revalidatePath("/app/compliance");
}

export async function addLicence(form: FormData) {
  const { user, business } = await requireOwner();
  const kind = String(form.get("kind")) as LicenceKind;
  const validUntil = String(form.get("validUntil") ?? "");
  const number = String(form.get("number") ?? "").trim().slice(0, 60) || null;
  if (!LICENCE_KINDS.includes(kind) || (validUntil && !/^\d{4}-\d{2}-\d{2}$/.test(validUntil))) return { error: "bad" as const };
  const [l] = await db.insert(t.licences).values({ businessId: business.id, kind, number, validUntil: validUntil || null, source: "person" }).returning();
  await syncTasks(business);
  await audit(business.id, user.id, "compliance.licence_added", { licenceId: l.id, kind }, { verification: "session" });
  refresh();
  return { ok: true as const };
}

export async function removeLicence(id: string) {
  const { user, business } = await requireOwner();
  await db.delete(t.complianceTasks).where(and(eq(t.complianceTasks.businessId, business.id), eq(t.complianceTasks.periodKey, `LIC:${id}`), eq(t.complianceTasks.status, "open")));
  await db.delete(t.licences).where(and(eq(t.licences.id, id), eq(t.licences.businessId, business.id)));
  await audit(business.id, user.id, "compliance.licence_removed", { licenceId: id }, { verification: "session" });
  refresh();
}

export async function addSenderEmail(form: FormData) {
  const { user, business } = await requireOwner();
  const email = normEmail(String(form.get("email") ?? ""));
  if (!validEmail(email)) return { error: "bad" as const };
  const taken = await db.query.businessEmails.findFirst({ where: eq(t.businessEmails.email, email) });
  if (taken && taken.businessId !== business.id) return { error: "taken" as const };
  await db.insert(t.businessEmails).values({ email, businessId: business.id }).onConflictDoNothing();
  await ensureInboxCode(business.id);
  await audit(business.id, user.id, "inbox.sender_added", { email }, { verification: "session" });
  refresh();
  return { ok: true as const };
}

export async function removeSenderEmail(email: string) {
  const { user, business } = await requireOwner();
  await db.delete(t.businessEmails).where(and(eq(t.businessEmails.email, email), eq(t.businessEmails.businessId, business.id)));
  await audit(business.id, user.id, "inbox.sender_removed", { email }, { verification: "session" });
  refresh();
}

/** "Check for new mail": fetch from the mailbox now and read this business's waiting mail. */
export async function checkMail() {
  const { business } = await requireOwner();
  if (!inboxReady()) return { error: "not_connected" as const };
  let fetched = 0;
  try { fetched = (await pollInbox(15)).fetched; } catch (e) { console.error("imap", e); return { error: "mailbox" as const }; }
  const waiting = await db.query.inboundEmails.findMany({ where: and(eq(t.inboundEmails.businessId, business.id), eq(t.inboundEmails.status, "new")), limit: 5 });
  for (const m of waiting) await processMail(m.id);
  refresh();
  return { ok: true as const, fetched, read: waiting.length };
}

/** A mail pasted or uploaded by hand (.eml, PDF or photo). Read straight away. */
export async function addMail(form: FormData) {
  const { user, business } = await requireOwner();
  const file = form.get("file");
  const subject = String(form.get("subject") ?? "").trim();
  const text = String(form.get("text") ?? "").trim();
  let row;
  if (file instanceof File && file.size) {
    if (file.size > 12 * 1024 * 1024) return { error: "too_big" as const };
    const bytes = Buffer.from(await file.arrayBuffer());
    const eml = file.name.toLowerCase().endsWith(".eml") || file.type === "message/rfc822";
    if (!eml && !/^(application\/pdf|image\/)/.test(file.type)) return { error: "type" as const };
    row = eml ? await addMailByHand(business.id, { raw: bytes })
      : await addMailByHand(business.id, { subject, text, file: { name: file.name.replace(/[^\w.() -]/g, "_").slice(-80), mime: file.type, bytes } });
  } else if (text.length >= 20) row = await addMailByHand(business.id, { subject, text });
  else return { error: "empty" as const };
  if (!row) return { error: "failed" as const };
  await audit(business.id, user.id, "inbox.mail_added_by_hand", { emailId: row.id }, { verification: "session" });
  refresh();
  return { ok: true as const, id: row.id, status: row.status };
}

/** Try reading a mail again (after a failure). */
export async function retryMail(id: string) {
  const { business } = await requireOwner();
  const m = await db.query.inboundEmails.findFirst({ where: and(eq(t.inboundEmails.id, id), eq(t.inboundEmails.businessId, business.id)) });
  if (!m || (m.status !== "failed" && m.status !== "new")) return;
  await db.update(t.inboundEmails).set({ status: "new", attempts: 0 }).where(eq(t.inboundEmails.id, id));
  await processMail(id);
  refresh();
}

export async function deleteMail(id: string) {
  const { user, business } = await requireOwner();
  const m = await db.query.inboundEmails.findFirst({ where: and(eq(t.inboundEmails.id, id), eq(t.inboundEmails.businessId, business.id)) });
  if (!m) return;
  await deletePrefix(`mail/${business.id}/${id}`).catch(() => {});
  await db.delete(t.complianceTasks).where(and(eq(t.complianceTasks.businessId, business.id), eq(t.complianceTasks.code, MAIL), eq(t.complianceTasks.periodKey, `MAIL:${id}`), eq(t.complianceTasks.status, "open")));
  await db.delete(t.inboundEmails).where(eq(t.inboundEmails.id, id));
  await audit(business.id, user.id, "inbox.mail_deleted", { emailId: id }, { verification: "session" });
  refresh();
  redirect("/app/compliance/inbox");
}

/** A supplier's bill attached to a mail goes through the same reading and checks as a bill sent on WhatsApp. */
export async function mailToBills(id: string, index: number) {
  const { user, business } = await requireOwner();
  const m = await db.query.inboundEmails.findFirst({ where: and(eq(t.inboundEmails.id, id), eq(t.inboundEmails.businessId, business.id)) });
  const a = m?.attachments[index];
  if (!a?.path || !/^(application\/pdf|image\/)/.test(a.mime)) return { error: "none" as const };
  const key = `uploads/${user.id}/${nanoid()}-${a.name.replace(/[^\w.-]/g, "_").slice(-60)}`;
  await putFile(key, await getFile(a.path), a.mime);
  await audit(business.id, user.id, "inbox.mail_to_bills", { emailId: id, file: a.name }, { verification: "session" });
  after(() => handleInbound({ channel: "web", messageId: `mail-${id}-${index}-${nanoid(6)}`, from: { webUserId: user.id },
    kind: a.mime.startsWith("image/") ? "image" : "document", media: { channel: "web", id: key, mime: a.mime, filename: a.name } }).catch((e) => console.error("mail bill", e)));
  return { ok: true as const };
}
