/**
 * Lekha.ai evaluation suites, matching the pitch-deck targets. Offline suites need no keys; AI suites run the moment
 * GEMINI_API_KEY (and optionally LYZR_*) is set, through the exact same code paths owners use.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { db, t } from "@/db";
import { aiReady, embedReady } from "@/agents/llm";
import { RULES } from "@/gst/rules-data";
import { noticeClock, reconcileNotice, NOTICE_RULES, type NoticeType, type Explanation } from "@/gst/notices";
import { findRules } from "@/agents/rag";
import { runAgent } from "@/agents/run";
import { ruleAnswer } from "@/engine/flows/ask";
import { checkGauntlet, findGauntlet, seedGauntlet } from "@/db/gauntlet-seed";
import rulesData from "../../evals/datasets/rules.json";
import complianceData from "../../evals/datasets/compliance.json";
import noticesData from "../../evals/datasets/notices.json";

export type Case = { id: string; ok: boolean; detail: string; ms?: number };
export type SuiteResult = { suite: string; title: string; mode: "offline" | "ai"; status: "pass" | "fail" | "skipped"; reason?: string;
  metrics: Record<string, string | number>; targets: Record<string, string>; cases: Case[] };

type RuleQ = { id: string; question: string; expect: string[]; trap: boolean };
type NoticeCase = { id: string; type: NoticeType; issuedOn: string; now: string; gap: number; expl: [string, number][];
  exp: { dueOn: string; daysLeft: number; overdue: boolean; gstr1Blocked: boolean; explained: number; drc03: number } };
export const RULE_QS = rulesData as RuleQ[];
/** Compliance beyond GST (income tax, TDS, PF/ESI, labour, FSSAI, company law): retrieval only. */
export const COMPLIANCE_QS = complianceData as { id: string; question: string; expect: string[] }[];
export const NOTICE_CASES = noticesData as NoticeCase[];

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const skip = (suite: string, title: string, targets: Record<string, string>): SuiteResult =>
  ({ suite, title, mode: "ai", status: "skipped", reason: "Needs LLM_BASE_URL + LLM_MODEL or GEMINI_API_KEY (and optionally LYZR_*) in .env.local", metrics: {}, targets, cases: [] });

// ── Gauntlet ────────────────────────────────────────────────────────────────
export async function gauntletSuite(opts: { fresh?: boolean } = {}): Promise<SuiteResult> {
  if (opts.fresh || !(await findGauntlet())) await seedGauntlet();
  const checks = await checkGauntlet();
  const planted = checks.filter((c) => c.n >= 1 && c.n <= 6);
  const caught = planted.filter((c) => c.ok).length;
  return { suite: "gauntlet", title: "20-bill gauntlet", mode: "offline", status: checks.every((c) => c.ok) ? "pass" : "fail",
    metrics: { caught: `${caught}/6` }, targets: { caught: "6/6" },
    cases: checks.map((c) => ({ id: c.n ? `mistake-${c.n}` : "clean", ok: c.ok, detail: `${c.name} — ${c.detail}` })) };
}

// ── Notices ─────────────────────────────────────────────────────────────────
export function noticeMathSuite(): SuiteResult {
  const cases = NOTICE_CASES.map((c) => {
    const clock = noticeClock(c.type, c.issuedOn, new Date(c.now));
    const rec = reconcileNotice({ gapPaise: c.gap * 100, explanations: c.expl.map(([kind, r]) => ({ kind, amountPaise: r * 100, billIds: [] }) as Explanation) });
    const got = { dueOn: clock.dueOn, daysLeft: clock.daysLeft, overdue: clock.overdue, gstr1Blocked: clock.gstr1Blocked, explained: rec.explainedPaise / 100, drc03: rec.payViaDrc03Paise / 100 };
    const bad = Object.entries(c.exp).filter(([k, v]) => got[k as keyof typeof got] !== v).map(([k, v]) => `${k}: expected ${v}, got ${got[k as keyof typeof got]}`);
    return { id: c.id, ok: !bad.length, detail: bad.join("; ") || `${c.type}: due ${got.dueOn}, ${got.daysLeft} days left, DRC-03 ${rupee(got.drc03)}` };
  });
  const passed = cases.filter((c) => c.ok).length;
  return { suite: "notices.math", title: "10 notices — clocks & reconciliation", mode: "offline", status: passed === cases.length ? "pass" : "fail",
    metrics: { correct: `${passed}/${cases.length}` }, targets: { correct: "10/10" }, cases };
}

export async function noticeDraftCase(c: NoticeCase) {
  const rec = reconcileNotice({ gapPaise: c.gap * 100, explanations: c.expl.map(([kind, r]) => ({ kind, amountPaise: r * 100, billIds: [] }) as Explanation) });
  const clock = noticeClock(c.type, c.issuedOn, new Date(c.now));
  const rule = NOTICE_RULES[c.type];
  const rules = await findRules(`${c.type} ${rule.rule} ${rule.mismatch}`, 4);
  const started = Date.now();
  const out = await runAgent("noticeTriage", {
    lang: "en", business: "Sample Business", notice_type: c.type, ref_no: `EVAL-${c.id}`, issued_on: c.issuedOn, reply_by: clock.dueOn, days_left: clock.daysLeft,
    reply_form: rule.replyForm, gstr1_blocked_if_missed: rule.blocksGstr1, notice_amount: rupee(c.gap),
    explanations: rec.lines.filter((l) => l.usedPaise > 0).map((l) => ({ reason: l.kind, amount: rupee(l.usedPaise / 100), bills: "—" })),
    pay_with_drc03: rupee(rec.payViaDrc03Paise / 100), rules: rules.map((r) => ({ code: r.code, title: r.title, text: r.body, source: r.sourceName })),
  }, { summary: `eval ${c.id}` });
  const ms = Date.now() - started;
  const allowed = new Set([c.gap, ...rec.lines.map((l) => l.usedPaise / 100), rec.payViaDrc03Paise / 100, 0].map((n) => rupee(n)));
  const amounts = [...out.reply_draft.matchAll(/₹\s?\d[\d,]*(?:\.\d+)?/g)].map((m) => m[0].replace(/\s/g, "").replace(/\.0+$/, "").replace(/,+$/, ""));
  const invented = amounts.filter((a) => !allowed.has(a));
  const problems = [
    ...(out.reply_draft.includes(rule.replyForm.replace(" Part B", "")) ? [] : [`reply does not name ${rule.replyForm}`]),
    ...(rec.payViaDrc03Paise > 0 && !out.reply_draft.includes(rupee(rec.payViaDrc03Paise / 100)) ? [`DRC-03 amount ${rupee(rec.payViaDrc03Paise / 100)} missing`] : []),
    ...(invented.length ? [`amounts not from the books: ${invented.join(", ")}`] : []),
  ];
  return { ok: !problems.length, ms, detail: problems.join("; ") || `${amounts.length} amounts, all from tested code`, draft: out.reply_draft };
}

export async function noticeDraftSuite(): Promise<SuiteResult> {
  const targets = { valid: "10/10 drafts name the form, carry the DRC-03 amount, invent no numbers" };
  if (!aiReady()) return skip("notices.drafts", "10 notices — Part B / ASMT-11 drafts", targets);
  const cases: Case[] = [];
  for (const c of NOTICE_CASES) {
    try { const r = await noticeDraftCase(c); cases.push({ id: c.id, ok: r.ok, detail: r.detail, ms: r.ms }); }
    catch (e) { cases.push({ id: c.id, ok: false, detail: `error: ${String(e).slice(0, 120)}` }); }
  }
  const ok = cases.filter((c) => c.ok).length;
  return { suite: "notices.drafts", title: "10 notices — Part B / ASMT-11 drafts", mode: "ai", status: ok === cases.length ? "pass" : "fail", metrics: { valid: `${ok}/${cases.length}` }, targets, cases };
}

// ── Rules ───────────────────────────────────────────────────────────────────
export async function ruleRetrievalSuite(): Promise<SuiteResult> {
  const codes = new Set(RULES.map((r) => r.code));
  const cases: Case[] = [];
  for (const q of RULE_QS.filter((x) => !x.trap)) {
    const missing = q.expect.filter((c) => !codes.has(c));
    const got = (await findRules(q.question, 4)).map((r) => r.code);
    const hit = q.expect.some((c) => got.includes(c));
    cases.push({ id: q.id, ok: !missing.length && hit, detail: missing.length ? `not in library: ${missing}` : `top-4: ${got.join(", ")}` });
  }
  const hits = cases.filter((c) => c.ok).length;
  return { suite: "rules.retrieval", title: "30 GST questions — rule library retrieval", mode: "offline", status: hits === cases.length ? "pass" : "fail",
    metrics: { "hit@4": `${hits}/${cases.length}`, search: embedReady() ? "vector" : "full-text" }, targets: { "hit@4": `${cases.length}/${cases.length}` }, cases };
}

export async function complianceRetrievalSuite(): Promise<SuiteResult> {
  const codes = new Set(RULES.map((r) => r.code));
  const cases: Case[] = [];
  for (const q of COMPLIANCE_QS) {
    const missing = q.expect.filter((c) => !codes.has(c));
    const got = (await findRules(q.question, 4)).map((r) => r.code);
    cases.push({ id: q.id, ok: !missing.length && q.expect.some((c) => got.includes(c)), detail: missing.length ? `not in library: ${missing}` : `top-4: ${got.join(", ")}` });
  }
  const hits = cases.filter((c) => c.ok).length;
  return { suite: "rules.compliance", title: `${cases.length} compliance questions beyond GST — rule library retrieval`, mode: "offline", status: hits === cases.length ? "pass" : "fail",
    metrics: { "hit@4": `${hits}/${cases.length}`, search: embedReady() ? "vector" : "full-text" }, targets: { "hit@4": `${cases.length}/${cases.length}` }, cases };
}

export async function ruleAnswerCase(q: RuleQ) {
  const started = Date.now();
  const r = await ruleAnswer(q.question, "en");
  const cited = r.cited.map((c) => c.code);
  const abstained = !r.sure;
  const groundedOrAbstained = abstained || cited.length > 0;
  const ok = q.trap ? abstained : !abstained && q.expect.some((c) => cited.includes(c));
  return { ok, groundedOrAbstained, ms: Date.now() - started, cited, abstained, answer: r.out.answer,
    detail: q.trap ? (abstained ? "said not sure ✓" : `answered an out-of-scope question (cited ${cited.join(", ") || "nothing"})`)
      : abstained ? "said not sure" : `cited ${cited.join(", ")}${ok ? "" : ` — expected one of ${q.expect.join(", ")}`}` };
}

export async function ruleAnswerSuite(): Promise<SuiteResult> {
  const targets = { "cited or not sure": "100%", "correct": "30/30 (traps → not sure)", "trap refusal": "6/6" };
  if (!aiReady()) return skip("rules.answers", "30 GST questions — cited answers or 'not sure'", targets);
  const cases: (Case & { grounded: boolean; trap?: boolean })[] = [];
  for (const q of RULE_QS) {
    try { const r = await ruleAnswerCase(q); cases.push({ id: q.id, ok: r.ok, grounded: r.groundedOrAbstained, trap: q.trap, detail: r.detail, ms: r.ms }); }
    catch (e) { cases.push({ id: q.id, ok: false, grounded: false, trap: q.trap, detail: `error: ${String(e).slice(0, 120)}` }); }
  }
  const grounded = cases.filter((c) => c.grounded).length, ok = cases.filter((c) => c.ok).length;
  const traps = cases.filter((c) => c.trap);
  const trapOk = traps.filter((c) => c.ok).length;
  return { suite: "rules.answers", title: "30 GST questions — cited answers or 'not sure'", mode: "ai",
    status: grounded === cases.length && ok === cases.length ? "pass" : "fail",
    metrics: { "cited or not sure": `${pct(grounded, cases.length)}%`, correct: `${ok}/${cases.length}`, "trap refusal": `${trapOk}/${traps.length}` }, targets, cases: cases.map((c) => ({ id: c.id, ok: c.ok, detail: c.detail, ms: c.ms })) };
}

// ── Storage ─────────────────────────────────────────────────────────────────
export async function saveRun(results: SuiteResult[]) {
  const runId = new Date().toISOString();
  await mkdir("evals/results", { recursive: true });
  await writeFile(path.join("evals/results", "latest.json"), JSON.stringify({ runId, results }, null, 2));
  for (const r of results) {
    await db.insert(t.evalRuns).values({ runId, suite: r.suite, status: r.status, mode: r.mode,
      summary: { title: r.title, metrics: r.metrics, targets: r.targets, reason: r.reason ?? null }, cases: r.cases as unknown as Record<string, unknown>[] });
  }
  return runId;
}
