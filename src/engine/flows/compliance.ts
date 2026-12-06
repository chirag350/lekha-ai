import { and, desc, eq } from "drizzle-orm";
import { db, t } from "@/db";
import { env } from "@/lib/env";
import { todayIST } from "@/gst/period";
import { upcoming, syncTasks } from "@/compliance/tasks";
import { taskTitle } from "@/compliance/text";
import { forwardAddress } from "@/compliance/inbox";
import { ensureInboxCode } from "@/compliance/setup";
import type { Ctx } from "../ctx";
import { dmy } from "../i18n";

/** "What is due?" in chat: the next things to file, pay or renew, with a link to the full list. */
export async function showCompliance(ctx: Ctx) {
  const biz = ctx.business;
  if (!biz) { ctx.sayKey("only_owner"); return; }
  if (!biz.complianceProfile) {
    ctx.push({ type: "link", text: ctx.t("cmp_setup_needed"), url: `${env.APP_URL}/app/compliance`, label: ctx.t("cmp_open") });
    return;
  }
  await syncTasks(biz);
  const today = todayIST();
  const rows = (await upcoming(biz.id, 30)).slice(0, 8);
  const lines = rows.map((r) => `• ${taskTitle(ctx.lang, r.code, r.title)} — ${ctx.t(r.dueDate < today ? "cmp_overdue" : "cmp_due_on", { date: dmy(r.dueDate) })}`);
  ctx.push({ type: "link", text: rows.length ? [ctx.t("cmp_chat_title"), "", ...lines].join("\n") : ctx.t("cmp_chat_none"),
    url: `${env.APP_URL}/app/compliance`, label: ctx.t("cmp_open") });
}

/** The forwarding address and the latest mail Lekha read. */
export async function showInbox(ctx: Ctx) {
  const biz = ctx.business;
  if (!biz) { ctx.sayKey("only_owner"); return; }
  const code = await ensureInboxCode(biz.id);
  const mails = await db.query.inboundEmails.findMany({ where: and(eq(t.inboundEmails.businessId, biz.id), eq(t.inboundEmails.status, "done")),
    orderBy: (x) => [desc(x.receivedAt)], limit: 3 });
  const lines = [ctx.t("inbox_chat", { address: forwardAddress(code) })];
  if (mails.length) lines.push("", ctx.t("inbox_latest"), ...mails.map((m) => `• ${m.summary?.title ?? m.subject ?? "—"}`));
  ctx.push({ type: "link", text: lines.join("\n"), url: `${env.APP_URL}/app/compliance/inbox`, label: ctx.t("mail_open_inbox") });
}
