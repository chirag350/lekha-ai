import crypto from "node:crypto";
import { and, asc, eq, lt, sql } from "drizzle-orm";
import { db, t } from "@/db";
import type { Lang, MailAttachment } from "@/db/schema";
import { env } from "@/lib/env";
import { putFile, getFile, deletePrefix } from "@/lib/storage";
import { runAgent } from "@/agents/run";
import { generate, aiReady } from "@/agents/llm";
import { notify } from "@/engine/deliver";
import { audit } from "@/engine/ctx";
import { tr } from "@/engine/i18n";
import { addDays, daysBetween, todayIST } from "@/gst/period";
import { toPaise } from "@/gst/money";
import { gmailConfirmation, htmlToText, isBulkMarketing, isOtp, looksCompliance, normEmail, routeMail, type MailHeaders } from "./mail";
import { cmpText } from "./text";
import { LIB, MAIL } from "./library";
import { syncTasks } from "./tasks";

/** True when the IMAP mailbox behind the inbox address is configured. */
export const inboxReady = () => !!(env.INBOX_IMAP_HOST && env.INBOX_IMAP_USER && env.INBOX_IMAP_PASSWORD);
export const plusOn = () => env.INBOX_PLUS_ADDRESSING === "on";
/** The address a business forwards to: its own plus address when the provider supports it, else the shared one. */
export function forwardAddress(code: string | null) {
  if (!plusOn() || !code) return env.INBOX_ADDRESS;
  const [local, domain] = env.INBOX_ADDRESS.split("@");
  return `${local}+${code}@${domain}`;
}

const MAX_ATTACH = 5;
const MAX_ATTACH_BYTES = 10 * 1024 * 1024;
const BODY_LIMIT = 20_000;

type Parsed = {
  messageId: string; fromAddr: string | null; fromName: string | null; subject: string; date: Date; text: string;
  headers: MailHeaders; hasUnsubscribe: boolean; attachments: { name: string; mime: string; bytes: Buffer }[];
};

/** Reads a raw RFC 822 message (from IMAP or an uploaded .eml). */
export async function parseRaw(raw: Buffer): Promise<Parsed> {
  const { simpleParser } = await import("mailparser");
  const m = await simpleParser(raw, { skipImageLinks: true, skipTextToHtml: true });
  const addr = (v: unknown): string[] => {
    const list = Array.isArray(v) ? v : v ? [v] : [];
    return list.flatMap((a: { value?: { address?: string }[]; text?: string }) => a.value?.map((x) => x.address ?? "").filter(Boolean) ?? [a.text ?? ""]);
  };
  const h = (k: string) => {
    const v = m.headers.get(k);
    return v == null ? [] : Array.isArray(v) ? v.map(String) : [typeof v === "object" && "text" in (v as object) ? String((v as { text: string }).text) : String(v)];
  };
  const extra = ["delivered-to", "x-original-to", "x-forwarded-to", "x-forwarded-for", "resent-from", "resent-to", "envelope-to", "x-envelope-to", "x-rcpt-to"].flatMap(h);
  const from = m.from?.value?.[0];
  return {
    messageId: (m.messageId ?? `sha-${crypto.createHash("sha256").update(raw).digest("hex").slice(0, 40)}`).slice(0, 300),
    fromAddr: from?.address ? normEmail(from.address) : null,
    fromName: from?.name || null,
    subject: (m.subject ?? "").slice(0, 300),
    date: m.date ?? new Date(),
    text: (m.text?.trim() || (typeof m.html === "string" ? htmlToText(m.html) : "")).slice(0, BODY_LIMIT),
    headers: { from: addr(m.from), to: addr(m.to), cc: addr(m.cc), extra },
    hasUnsubscribe: h("list-unsubscribe").length > 0,
    attachments: m.attachments.filter((a) => a.contentDisposition !== "inline" || /pdf/.test(a.contentType))
      .slice(0, MAX_ATTACH).filter((a) => a.size <= MAX_ATTACH_BYTES)
      .map((a, i) => ({ name: (a.filename ?? `attachment-${i + 1}`).replace(/[^\w.() -]/g, "_").slice(-80), mime: a.contentType, bytes: a.content })),
  };
}

/** Which business a mail is for, or null. */
async function findBusiness(p: Parsed) {
  const known = new Set((await db.query.businessEmails.findMany({ columns: { email: true } })).map((e) => e.email));
  const g = gmailConfirmation(p.fromAddr ?? "", p.subject, p.text);
  const route = g && known.has(g.email) ? { by: "email" as const, email: g.email } : routeMail(p.headers, env.INBOX_ADDRESS, (e) => known.has(e));
  if (!route) return null;
  if (route.by === "code") {
    const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.inboxCode, route.code) });
    return biz ? { biz, by: "code" as const } : null;
  }
  const row = await db.query.businessEmails.findFirst({ where: eq(t.businessEmails.email, route.email) });
  const biz = row && (await db.query.businesses.findFirst({ where: eq(t.businesses.id, row.businessId) }));
  return biz ? { biz, by: "email" as const } : null;
}

/**
 * Saves one mail. Mail that matches no business keeps only its sender and subject, and is never read.
 * Returns the row (or null if this mail was already saved).
 */
export async function storeMail(p: Parsed, opts: { businessId?: string; by?: "manual" | "demo" } = {}) {
  const hit = opts.businessId ? { biz: { id: opts.businessId }, by: opts.by ?? "manual" } : await findBusiness(p);
  const preFiltered = !!hit && (isOtp(p.subject, p.text) || (!p.attachments.length && isBulkMarketing(p.fromAddr ?? "", p.subject, p.text, p.hasUnsubscribe)));
  const [row] = await db.insert(t.inboundEmails).values({
    businessId: hit?.biz.id ?? null, messageId: hit ? p.messageId : `unmatched:${p.messageId}`.slice(0, 300),
    fromAddr: p.fromAddr, fromName: p.fromName, subject: p.subject, receivedAt: p.date,
    routedBy: hit?.by ?? null, status: !hit ? "unmatched" : preFiltered ? "skipped" : "new",
    relevant: preFiltered ? false : null, processedAt: preFiltered ? new Date() : null,
    bodyText: hit && !preFiltered ? p.text : null,
  }).onConflictDoNothing().returning();
  if (!row || !hit || preFiltered) return row ?? null;
  const atts: MailAttachment[] = [];
  for (const [i, a] of p.attachments.entries()) {
    const path = `mail/${hit.biz.id}/${row.id}/${i}-${a.name}`;
    try { await putFile(path, a.bytes, a.mime); atts.push({ name: a.name, mime: a.mime, size: a.bytes.length, path }); }
    catch (e) { console.error("mail attachment", e); atts.push({ name: a.name, mime: a.mime, size: a.bytes.length, path: null }); }
  }
  if (atts.length) await db.update(t.inboundEmails).set({ attachments: atts }).where(eq(t.inboundEmails.id, row.id));
  return { ...row, attachments: atts };
}

/** Fetches unread mail from the IMAP mailbox, saves it, and marks it read. Needs a Node.js runtime (TCP). */
export async function pollInbox(limit = 25) {
  if (!inboxReady()) return { configured: false, fetched: 0 };
  const { ImapFlow } = await import("imapflow");
  const client = new ImapFlow({
    host: env.INBOX_IMAP_HOST!, port: env.INBOX_IMAP_PORT, secure: env.INBOX_IMAP_TLS !== "off",
    auth: { user: env.INBOX_IMAP_USER!, pass: env.INBOX_IMAP_PASSWORD! }, logger: false, socketTimeout: 30_000,
  });
  client.on("error", (e: unknown) => console.error("imap", e));
  await client.connect();
  let fetched = 0;
  try {
    const lock = await client.getMailboxLock(env.INBOX_IMAP_MAILBOX);
    try {
      const uids = (await client.search({ seen: false }, { uid: true })) || [];
      for (const uid of uids.slice(0, limit)) {
        const msg = await client.fetchOne(String(uid), { source: true }, { uid: true });
        if (!msg || !msg.source) continue;
        await storeMail(await parseRaw(msg.source));
        await client.messageFlagsAdd(String(uid), ["\\Seen"], { uid: true });
        fetched++;
      }
    } finally { lock.release(); }
  } finally { await client.logout().catch(() => {}); }
  return { configured: true, fetched };
}

const TRANSCRIBE = `Copy the text of this document exactly as printed, in reading order. No comments, no summary. At most 4000 characters.`;

async function attachmentText(atts: MailAttachment[], businessId: string) {
  const out: string[] = [];
  for (const a of atts.filter((x) => x.path && /^(application\/pdf|image\/)/.test(x.mime)).slice(0, 2)) {
    try {
      const bytes = await getFile(a.path!);
      const text = await generate({ system: TRANSCRIBE, task: "vision", parts: [{ text: `File: ${a.name}` }, { inlineData: { mimeType: a.mime, data: bytes.toString("base64") } }] });
      out.push(`--- ${a.name} ---\n${text.slice(0, 4000)}`);
    } catch (e) { console.warn("mail attachment read", businessId, String(e).slice(0, 160)); }
  }
  return out.join("\n\n");
}

const isoDate = (s: string | null | undefined) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : null);

/** Reads one saved mail with the Compliance Inbox agent and acts on it: closes or adds tasks, saves licences, alerts the owner. */
export async function processMail(id: string) {
  const row = await db.query.inboundEmails.findFirst({ where: eq(t.inboundEmails.id, id) });
  if (!row || row.status !== "new" || !row.businessId) return row;
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, row.businessId) });
  if (!biz) return row;
  const owner = biz.ownerId ? await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) }) : null;
  const lang: Lang = owner?.lang ?? "en";
  const body = row.bodyText ?? "", subject = row.subject ?? "", from = row.fromAddr ?? "";

  const forget = async (status: "skipped", extra: Partial<typeof t.inboundEmails.$inferInsert> = {}) => {
    await deletePrefix(`mail/${biz.id}/${row.id}`).catch(() => {});
    await db.update(t.inboundEmails).set({ status, relevant: false, bodyText: null, summary: null, processedAt: new Date(), error: null,
      attachments: row.attachments.map((a) => ({ ...a, path: null })), ...extra }).where(eq(t.inboundEmails.id, row.id));
  };
  if (isOtp(subject, body) || (!row.attachments.length && isBulkMarketing(from, subject, body))) {
    await forget("skipped");
    return db.query.inboundEmails.findFirst({ where: eq(t.inboundEmails.id, id) });
  }

  // Gmail's forwarding confirmation: shown as is, no AI needed.
  const g = gmailConfirmation(from, subject, body);
  if (g) {
    await db.update(t.inboundEmails).set({ status: "done", relevant: true, processedAt: new Date(), refNo: g.code,
      summary: { title: cmpText(lang, "gmail_code_title").replace("{code}", g.code ?? "—"), what: cmpText(lang, "gmail_code_what"), steps: [], lang,
        category: "other", kind: "other", urgency: "act_now" } }).where(eq(t.inboundEmails.id, row.id));
    if (owner && !biz.isDemo) await notify(owner.id, [{ type: "link", text: tr(lang, "mail_new", { title: cmpText(lang, "gmail_code_title").replace("{code}", g.code ?? "—") }),
      url: `${env.APP_URL}/app/compliance/inbox/${row.id}`, label: tr(lang, "mail_open") }]);
    return db.query.inboundEmails.findFirst({ where: eq(t.inboundEmails.id, id) });
  }

  try {
    if (!aiReady() && !env.LYZR_API_KEY) throw new Error("No AI is configured");
    const close = looksCompliance(from, subject, body);
    const attached = close && row.attachments.length ? await attachmentText(row.attachments, biz.id) : "";
    const today = todayIST();
    const out = await runAgent("inbox", {
      lang, today,
      business: { name: biz.name, state: biz.stateCode, profile: biz.complianceProfile ?? "not set" },
      mail: { from: `${row.fromName ?? ""} <${from}>`, subject, date: row.receivedAt.toISOString().slice(0, 10), body: body.slice(0, 8000),
        attachments: row.attachments.map((a) => a.name), attachments_text: attached || null },
    }, { businessId: biz.id, userId: owner?.id, summary: subject.slice(0, 100) });

    if (!out.relevant) { await forget("skipped"); return db.query.inboundEmails.findFirst({ where: eq(t.inboundEmails.id, id) }); }

    const due = isoDate(out.due_date);
    const patch: Partial<typeof t.inboundEmails.$inferInsert> = {
      status: "done", relevant: true, processedAt: new Date(), error: null,
      summary: { title: out.title.slice(0, 120), what: out.what, steps: out.steps.slice(0, 3), lang, category: out.category, kind: out.kind, urgency: out.urgency,
        supplierBill: out.kind === "supplier_invoice" },
      dueDate: due, amountPaise: out.amount != null && out.amount >= 0 ? toPaise(out.amount) : null, refNo: out.ref_no?.slice(0, 80) ?? null,
    };

    // A licence with its validity: saved, and its renewal joins the task list.
    if (out.licence && (out.licence.number || isoDate(out.licence.valid_until))) {
      const existing = await db.query.licences.findFirst({ where: and(eq(t.licences.businessId, biz.id), eq(t.licences.kind, out.licence.kind)) });
      const values = { number: out.licence.number ?? existing?.number ?? null, validUntil: isoDate(out.licence.valid_until) ?? existing?.validUntil ?? null, emailId: row.id };
      if (existing) await db.update(t.licences).set(values).where(eq(t.licences.id, existing.id));
      else await db.insert(t.licences).values({ businessId: biz.id, kind: out.licence.kind, source: "mail", ...values });
      await syncTasks(biz);
    }

    // The mail proves a regular filing or payment was done: close that task.
    const code = out.task_code && LIB.has(out.task_code) ? out.task_code : null;
    let taskId: string | null = null;
    if (code && out.completes_task) {
      const open = await db.query.complianceTasks.findMany({ where: and(eq(t.complianceTasks.businessId, biz.id), eq(t.complianceTasks.code, code), eq(t.complianceTasks.status, "open")),
        orderBy: (x) => [asc(x.dueDate)] });
      const period = out.period && /^\d{4}-\d{2}$/.test(out.period) ? out.period : null;
      const pick = (period && open.find((o) => o.periodKey === period || o.periodKey === `Q:${period}` || o.periodKey.includes(period)))
        ?? open.filter((o) => Math.abs(daysBetween(today, o.dueDate)) <= 45)[0];
      if (pick) {
        await db.update(t.complianceTasks).set({ status: "done", doneVia: "mail", doneAt: new Date(), emailId: row.id }).where(eq(t.complianceTasks.id, pick.id));
        taskId = pick.id;
      }
    } else if (due && due >= addDays(today, -30) && out.kind !== "acknowledgement" && out.kind !== "payment_receipt") {
      // A deadline in the mail: linked to the library task with that date, or a task of its own.
      const same = code ? await db.query.complianceTasks.findFirst({ where: and(eq(t.complianceTasks.businessId, biz.id), eq(t.complianceTasks.code, code), eq(t.complianceTasks.dueDate, due)) }) : null;
      if (same) taskId = same.id;
      else {
        const [task] = await db.insert(t.complianceTasks).values({ businessId: biz.id, code: MAIL, periodKey: `MAIL:${row.id}`, dueDate: due, title: out.title.slice(0, 120), emailId: row.id })
          .onConflictDoNothing().returning();
        taskId = task?.id ?? null;
      }
    }
    let billId: string | null = null;
    if (out.kind === "supplier_invoice") {
      const billAtt = row.attachments.find((a) => a.path && /^(application\/pdf|image\/)/.test(a.mime));
      if (billAtt?.path) {
        try {
          const bytes = await getFile(billAtt.path);
          const file = { bytes, mime: billAtt.mime };
          const { readDocument } = await import("@/agents/vision");
          const { cleanRead, saveExtraction, confirmBill } = await import("@/engine/flows/bills");
          const { Ctx } = await import("@/engine/ctx");
          const vision = await readDocument(file, { businessId: biz.id });
          if (vision.readable && vision.doc_type !== "not_a_bill" && vision.doc_type !== "estimate") {
            billId = crypto.randomUUID();
            await db.insert(t.bills).values({
              id: billId, businessId: biz.id, status: "reading",
              source: billAtt.mime.includes("pdf") ? "pdf" : "photo",
              filePath: billAtt.path, fileMime: billAtt.mime,
            });
            const { clean, mismatched } = await cleanRead(file, vision, biz, owner?.id ?? null);
            const fallbackUser = owner ?? { id: biz.ownerId ?? "system", lang, role: "owner" } as typeof t.users.$inferSelect;
            const ctx = new Ctx(fallbackUser, biz, "web", null, {});
            await saveExtraction(ctx, billId, { ...clean, verifyMismatch: mismatched }, { suggestedRate: null });
            const savedBill = await db.query.bills.findFirst({ where: eq(t.bills.id, billId) });
            // Clean, verified routine bills auto-save into the register; flagged/uncertain ones await review.
            if (savedBill && savedBill.status === "needs_confirm" && !savedBill.issues.length && !mismatched.length) {
              await confirmBill(ctx, savedBill);
            }
            await audit(biz.id, owner?.id ?? null, "mail.bill_extracted", { emailId: row.id, billId, autoConfirmed: savedBill?.status === "needs_confirm" && !savedBill.issues.length });
          }
        } catch (err) {
          console.warn("mail bill handoff", biz.id, String(err).slice(0, 160));
        }
      }
    }

    // Only mail about compliance keeps its text.
    await db.update(t.inboundEmails).set({ ...patch, taskId }).where(eq(t.inboundEmails.id, row.id));
    await audit(biz.id, null, "mail.read", { emailId: row.id, category: out.category, kind: out.kind, taskId, billId });

    if (owner && !biz.isDemo && out.urgency !== "info") {
      const lines = [tr(lang, "mail_new", { title: out.title }), out.what];
      if (due) lines.push(tr(lang, "cmp_due_on", { date: `${due.slice(8, 10)}-${due.slice(5, 7)}-${due.slice(0, 4)}` }));
      await notify(owner.id, [{ type: "link", text: lines.join("\n"), url: `${env.APP_URL}/app/compliance/inbox/${row.id}`, label: tr(lang, "mail_open") }]);
    }
  } catch (e) {
    const attempts = row.attempts + 1;
    await db.update(t.inboundEmails).set({ attempts, error: String(e).slice(0, 300), ...(attempts >= 3 ? { status: "failed" as const } : {}) }).where(eq(t.inboundEmails.id, row.id));
  }
  return db.query.inboundEmails.findFirst({ where: eq(t.inboundEmails.id, id) });
}

/** Every 5 minutes: fetch new mail, then read waiting mail until the time budget is used. */
export async function inboxTick(budgetMs = 40_000) {
  const started = Date.now();
  let poll: unknown = "off";
  try { poll = await pollInbox(); } catch (e) { console.error("imap poll", e); poll = "error"; }
  let read = 0;
  const waiting = await db.query.inboundEmails.findMany({ where: and(eq(t.inboundEmails.status, "new"), lt(t.inboundEmails.attempts, 3)), orderBy: (x) => [asc(x.receivedAt)], limit: 20 });
  for (const m of waiting) {
    if (Date.now() - started > budgetMs) break;
    await processMail(m.id);
    read++;
  }
  // Mail that matched no business: sender and subject are kept for 30 days only.
  await db.delete(t.inboundEmails).where(and(eq(t.inboundEmails.status, "unmatched"), lt(t.inboundEmails.createdAt, new Date(Date.now() - 30 * 86400_000))));
  return { poll, read };
}

/** A mail the owner pasted or uploaded by hand: saved for their business and read straight away. */
export async function addMailByHand(businessId: string, input: { raw?: Buffer; subject?: string; text?: string; file?: { name: string; mime: string; bytes: Buffer } }) {
  let p: Parsed;
  if (input.raw) p = await parseRaw(input.raw);
  else p = {
    messageId: `manual-${crypto.randomUUID()}`, fromAddr: null, fromName: null, subject: (input.subject ?? "").slice(0, 300) || (input.file?.name ?? ""),
    date: new Date(), text: (input.text ?? "").slice(0, BODY_LIMIT), headers: { from: [], to: [], cc: [], extra: [] },
    hasUnsubscribe: false, attachments: input.file ? [input.file] : [],
  };
  // The same .eml uploaded twice is read once; by hand it may also have arrived by forwarding before.
  const existing = await db.query.inboundEmails.findFirst({ where: and(eq(t.inboundEmails.messageId, p.messageId), eq(t.inboundEmails.businessId, businessId)) });
  if (existing) return existing;
  if (input.raw) p.messageId = (await db.query.inboundEmails.findFirst({ where: eq(t.inboundEmails.messageId, p.messageId) })) ? `manual-${crypto.randomUUID()}` : p.messageId;
  const row = await storeMail(p, { businessId, by: "manual" });
  return row ? processMail(row.id) : null;
}

export async function inboxCounts(businessId: string) {
  const [r] = await db.select({
    kept: sql<number>`count(*) filter (where ${t.inboundEmails.status} = 'done')::int`,
    skipped: sql<number>`count(*) filter (where ${t.inboundEmails.status} = 'skipped')::int`,
    waiting: sql<number>`count(*) filter (where ${t.inboundEmails.status} = 'new')::int`,
    urgent: sql<number>`count(*) filter (where ${t.inboundEmails.status} = 'done' and ${t.inboundEmails.summary}->>'urgency' = 'act_now')::int`,
  }).from(t.inboundEmails).where(eq(t.inboundEmails.businessId, businessId));
  return r ?? { kept: 0, skipped: 0, waiting: 0, urgent: 0 };
}
