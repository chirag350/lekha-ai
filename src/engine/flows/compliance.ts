import { and, desc, eq } from "drizzle-orm";
import { db, t } from "@/db";
import { env } from "@/lib/env";
import { todayIST } from "@/gst/period";
import { upcoming, syncTasks } from "@/compliance/tasks";
import { taskTitle } from "@/compliance/text";
import { forwardAddress } from "@/compliance/inbox";
import { ensureInboxCode } from "@/compliance/setup";
import { audit, type Ctx } from "../ctx";
import { dmy } from "../i18n";

/** "What is due?" in chat: the next things to file, pay or renew, with a quick manual mark-done button and web link. */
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
  if (rows.length) {
    const top = rows[0];
    ctx.buttons(ctx.t("cmp_quick_action", { title: taskTitle(ctx.lang, top.code, top.title) }), [
      { id: `cmp_done:${top.id}`, title: ctx.t("b_mark_next_done") },
    ]);
  }
}

/** Owner marks a compliance task done directly from chat (Manual Control). */
export async function markComplianceDone(ctx: Ctx, taskId: string) {
  const biz = ctx.business;
  if (!biz) { ctx.sayKey("only_owner"); return; }
  const task = await db.query.complianceTasks.findFirst({
    where: and(eq(t.complianceTasks.id, taskId), eq(t.complianceTasks.businessId, biz.id)),
  });
  if (!task) { ctx.sayKey("unknown"); return; }
  await db.update(t.complianceTasks)
    .set({ status: "done", doneAt: new Date(), doneBy: ctx.user.id, doneVia: "person" })
    .where(eq(t.complianceTasks.id, taskId));
  await audit(biz.id, ctx.user.id, "compliance.task_done", { taskId, code: task.code, periodKey: task.periodKey }, { verification: "session" });
  ctx.sayKey("cmp_marked_done", { title: taskTitle(ctx.lang, task.code, task.title) });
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
