import { stage } from "@/lib/progress";
import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { findRules, type RuleHit } from "@/agents/rag";
import { runAgent } from "@/agents/run";
import { ruleDomain } from "@/gst/rules-data";
import { env } from "@/lib/env";
import { audit, type Ctx } from "../ctx";
import { dmy, tr } from "../i18n";
import { notify } from "../deliver";

export type QuestionDomain = "tax_accounting" | "regulatory_licensing" | "general";

const REGULATORY_RE = /\b(fssai|foscos|food\s*(?:licen[cs]e|registration|safety|d1)|form\s*d1|shops?\s*(?:and|&)?\s*establishments?|trade\s*licen[cs]e|municipal\s*licen[cs]e|factory\s*licen[cs]e|pollution|kspcb|spcb|cto|cte|fire\s*noc|legal\s*metrology|weighing|udyam|msme\s*registration|iec|dgft|epfo?|esic?|provident\s*fund|labour\s*code|osh\s*code|appointment\s*letter|minimum\s*wage)\b/i;

const PORTALS: { re: RegExp; portal: string; url: string }[] = [
  { re: /\b(fssai|foscos|food|d1)\b/i, portal: "FoSCoS (FSSAI)", url: "https://foscos.fssai.gov.in/" },
  { re: /\b(epf|epfo|pf|provident)\b/i, portal: "EPFO", url: "https://www.epfindia.gov.in/" },
  { re: /\b(esi|esic)\b/i, portal: "ESIC", url: "https://www.esic.gov.in/" },
  { re: /\b(iec|dgft|import|export)\b/i, portal: "DGFT", url: "https://www.dgft.gov.in/" },
  { re: /\b(udyam|msme)\b/i, portal: "Udyam Registration", url: "https://udyamregistration.gov.in/" },
  { re: /\b(shops?|labour|wage|osh|factory|appointment)\b/i, portal: "Ministry of Labour / State Labour Portal", url: "https://labour.gov.in/" },
  { re: /\b(trade|pollution|fire|noc|cto|cte|licen[cs]e|metrology)\b/i, portal: "National Single Window System (NSWS)", url: "https://www.nsws.gov.in/" },
];

export function portalForQuestion(question: string, hint?: string | null): { portal: string; url: string } {
  const hit = PORTALS.find((p) => p.re.test(question));
  if (hit) return { portal: hit.portal, url: hit.url };
  if (hint && /^https:\/\//.test(hint)) return { portal: "Official Portal", url: hint };
  return { portal: "National Single Window System (NSWS)", url: "https://www.nsws.gov.in/" };
}

/**
 * Classifies whether an uncertain question belongs to a tax/accounting expert or an operational/licensing regulator.
 * Licensing & operational questions (FSSAI, trade/shop/factory licences, labour, IEC, Udyam) NEVER route to a GST accountant.
 */
export function classifyQuestionDomain(question: string, retrieved: RuleHit[], agentDomain?: QuestionDomain): QuestionDomain {
  if (REGULATORY_RE.test(question)) return "regulatory_licensing";
  if (agentDomain === "regulatory_licensing" || agentDomain === "general") return agentDomain;
  if (retrieved.length && retrieved.every((r) => ruleDomain(r.code) === "regulatory_licensing")) return "regulatory_licensing";
  return agentDomain ?? "tax_accounting";
}

/**
 * Lekha was not sure (no verified cited rule).
 * - Licensing/regulatory questions (FSSAI, trade licences, labour, IEC, Udyam) link directly to the official portal — never to an accountant.
 * - General out-of-scope questions say not sure honestly without escalating.
 * - Tax/accounting questions escalate to the business's linked accountant (or advise checking with an accountant).
 */
export async function escalate(ctx: Ctx, question: string, opts: { domain?: QuestionDomain; portalHint?: string | null } = {}) {
  const domain = opts.domain ?? (REGULATORY_RE.test(question) ? "regulatory_licensing" : "tax_accounting");
  if (domain === "regulatory_licensing") {
    const { portal, url } = portalForQuestion(question, opts.portalHint);
    const text = ctx.t("not_sure_regulator", { portal, url });
    if (ctx.business) {
      ctx.push({ type: "link", text, url: `${env.APP_URL}/app/compliance`, label: ctx.t("cmp_open") });
    } else {
      ctx.say(text);
    }
    return;
  }
  if (domain === "general") {
    ctx.sayKey("not_sure_general");
    return;
  }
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
 * The Compliance Rules agent on the dated library: only rules retrieved for this question can be cited; an answer with no
 * valid citation counts as "not sure". Shared by chat and the evaluation suite.
 */
export async function ruleAnswer(question: string, lang: "en" | "hi" | "kn", ids: { businessId?: string | null; userId?: string | null } = {}) {
  stage("rules");
  const rules = await findRules(question, 6);
  stage("answering");
  const out = await runAgent("rules", {
    mode: "question", lang, question,
    rules: rules.map((r) => ({ code: r.code, title: r.title, text: r.body, source: r.sourceName, effective_from: r.effectiveFrom })),
  }, { businessId: ids.businessId, userId: ids.userId, summary: question.slice(0, 120) });
  const cited = rules.filter((r) => out.cited.includes(r.code));
  const domain = classifyQuestionDomain(question, rules, out.domain);
  return { out, cited, retrieved: rules.map((r) => r.code), domain, portalHint: out.portal_hint ?? null, sure: out.sure && cited.length > 0 };
}

export async function answerQuestion(ctx: Ctx, question: string) {
  try {
    const { out, cited, domain, portalHint, sure } = await ruleAnswer(question, ctx.lang, { businessId: ctx.business?.id, userId: ctx.user.id });
    if (!sure) { await escalate(ctx, question, { domain, portalHint }); return; }
    ctx.say([out.answer, ...out.steps.map((s, i) => `${i + 1}. ${s}`), "", ...cited.map((r) => ctx.t("rule_source", { source: r.sourceName, date: dmy(r.effectiveFrom) }))].join("\n"));
  } catch {
    await escalate(ctx, question);
  }
}

export async function explainNotice(ctx: Ctx, noticeText: string, filePath: string | null) {
  if (!noticeText.trim()) { ctx.sayKey("read_fail"); return; }
  stage("notice");
  const rules = await findRules(noticeText.slice(0, 1500), 6);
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
    if (!out.sure) {
      const domain = classifyQuestionDomain(noticeText.slice(0, 500), rules, out.domain);
      lines.push("", domain === "regulatory_licensing"
        ? ctx.t("not_sure_regulator", portalForQuestion(noticeText.slice(0, 500), out.portal_hint))
        : ctx.t("not_sure"));
    }
    lines.push("", ...cited.map((r) => ctx.t("rule_source", { source: r.sourceName, date: dmy(r.effectiveFrom) })));
    ctx.say(lines.join("\n"));
  } catch {
    ctx.sayKey("not_sure");
  }
  if (ctx.business) await db.insert(t.notices).values({ businessId: ctx.business.id, filePath, summary });
}
