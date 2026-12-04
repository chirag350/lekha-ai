import { stage } from "@/lib/progress";
import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { findRules } from "@/agents/rag";
import { runAgent } from "@/agents/run";
import { env } from "@/lib/env";
import { audit, type Ctx } from "../ctx";
import { dmy, tr } from "../i18n";
import { notify } from "../deliver";

/**
 * Lekha was not sure (no cited rule). If the business has an accountant, the question goes to them in /ca and the
 * owner is told; otherwise the owner is told to check with an accountant.
 */
export async function escalate(ctx: Ctx, question: string) {
  const biz = ctx.business;
  const accs = biz ? await db.select({ u: t.users }).from(t.accountantLinks).innerJoin(t.users, eq(t.users.id, t.accountantLinks.accountantId))
    .where(eq(t.accountantLinks.businessId, biz.id)) : [];
  if (!biz || !accs.length) { ctx.sayKey("not_sure"); return; }
  const [q] = await db.insert(t.questions).values({ businessId: biz.id, userId: ctx.user.id, question: question.slice(0, 1000) }).returning();
  await audit(biz.id, ctx.user.id, "question.escalated", { questionId: q.id });
  for (const { u } of accs) {
    await notify(u.id, [{ type: "link", text: tr(u.lang, "question_for_ca", { business: biz.name, question: question.slice(0, 300) }),
      url: `${env.APP_URL}/ca/questions`, label: tr(u.lang, "b_answer") }]);
  }
  ctx.sayKey("not_sure_escalated", { name: accs[0].u.name ?? "" });
}

/**
 * The GST Rules agent on the dated library: only rules retrieved for this question can be cited; an answer with no
 * valid citation counts as "not sure". Shared by chat and the evaluation suite.
 */
export async function ruleAnswer(question: string, lang: "en" | "hi" | "kn", ids: { businessId?: string | null; userId?: string | null } = {}) {
  stage("rules");
  const rules = await findRules(question, 4);
  stage("answering");
  const out = await runAgent("rules", {
    mode: "question", lang, question,
    rules: rules.map((r) => ({ code: r.code, title: r.title, text: r.body, source: r.sourceName, effective_from: r.effectiveFrom })),
  }, { businessId: ids.businessId, userId: ids.userId, summary: question.slice(0, 120) });
  const cited = rules.filter((r) => out.cited.includes(r.code));
  return { out, cited, retrieved: rules.map((r) => r.code), sure: out.sure && cited.length > 0 };
}

export async function answerQuestion(ctx: Ctx, question: string) {
  try {
    const { out, cited, sure } = await ruleAnswer(question, ctx.lang, { businessId: ctx.business?.id, userId: ctx.user.id });
    if (!sure) { await escalate(ctx, question); return; }
    ctx.say([out.answer, ...out.steps.map((s, i) => `${i + 1}. ${s}`), "", ...cited.map((r) => ctx.t("rule_source", { source: r.sourceName, date: dmy(r.effectiveFrom) }))].join("\n"));
  } catch {
    await escalate(ctx, question);
  }
}

export async function explainNotice(ctx: Ctx, noticeText: string, filePath: string | null) {
  if (!noticeText.trim()) { ctx.sayKey("read_fail"); return; }
  stage("notice");
  const rules = await findRules(noticeText.slice(0, 1500), 4);
  let summary: Record<string, unknown> = { text: noticeText.slice(0, 4000) };
  try {
    const out = await runAgent("rules", {
      mode: "notice", lang: ctx.lang, notice: noticeText.slice(0, 4000),
      rules: rules.map((r) => ({ code: r.code, title: r.title, text: r.body, source: r.sourceName, effective_from: r.effectiveFrom })),
    }, { businessId: ctx.business?.id, userId: ctx.user.id, summary: "notice" });
    summary = { ...summary, ...out };
    const cited = rules.filter((r) => out.cited.includes(r.code));
    const lines = [ctx.t("notice_title"), "", out.answer];
    if (out.steps.length) lines.push("", ctx.t("notice_steps"), ...out.steps.map((s, i) => `${i + 1}. ${s}`));
    if (out.deadline) lines.push("", ctx.t("notice_deadline", { date: out.deadline }));
    if (!out.sure) lines.push("", ctx.t("not_sure"));
    lines.push("", ...cited.map((r) => ctx.t("rule_source", { source: r.sourceName, date: dmy(r.effectiveFrom) })));
    ctx.say(lines.join("\n"));
  } catch {
    ctx.sayKey("not_sure");
  }
  if (ctx.business) await db.insert(t.notices).values({ businessId: ctx.business.id, filePath, summary });
}
