/**
 * Lekha.ai evaluation suite (pitch-deck benchmarks).
 *   pnpm eval                    → every suite; AI suites run when LLM_BASE_URL or GEMINI_API_KEY is set, otherwise SKIPPED
 *   pnpm eval:offline            → only the suites that need no keys (gauntlet, notice maths, rule retrieval, bill key)
 *   pnpm eval -- --suite=rules.answers --limit=10 --fresh-gauntlet
 *   pnpm eval:promptfoo          → the same AI suites through Promptfoo (needs the dev server running)
 * Results: evals/results/latest.json, /evals, and /story#architecture.
 */
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });

async function main() {
  const args = process.argv.slice(2);
  const flag = (k: string) => args.find((a) => a.startsWith(`--${k}`))?.split("=")[1] ?? (args.includes(`--${k}`) ? "1" : undefined);
  const s = await import("@/evals/suites");
  if (flag("promptfoo-gen")) { await promptfooGen(s); process.exit(0); }
  const offline = !!flag("offline"), only = flag("suite"), limit = flag("limit") ? Number(flag("limit")) : undefined;
  const all: [string, () => Promise<import("@/evals/suites").SuiteResult> | import("@/evals/suites").SuiteResult, boolean][] = [
    ["gauntlet", () => s.gauntletSuite({ fresh: !!flag("fresh-gauntlet") }), false],
    ["notices.math", () => s.noticeMathSuite(), false],
    ["rules.retrieval", () => s.ruleRetrievalSuite(), false],
    ["rules.compliance", () => s.complianceRetrievalSuite(), false],
    ["bills.key", () => s.billKeySuite(), false],
    ["bills.read", () => s.billReadSuite(limit), true],
    ["bills.real", () => s.billRealSuite(limit), true],
    ["rules.answers", () => s.ruleAnswerSuite(), true],
    ["rules.compliance.answers", () => s.complianceAnswerSuite(), true],
    ["notices.drafts", () => s.noticeDraftSuite(), true],
    ["inbox.eval", () => s.inboxEvalSuite(), true],
    ["voice.sarvam", () => s.voiceSarvamSuite(), true],
  ];
  const results = [];
  for (const [name, run, ai] of all) {
    if (only && !name.startsWith(only)) continue;
    if (offline && ai) continue;
    const t0 = Date.now();
    process.stdout.write(`▶ ${name} … `);
    const r = await run();
    results.push(r);
    const icon = r.status === "pass" ? "✅" : r.status === "skipped" ? "⏭️ " : "❌";
    console.log(`${icon} ${r.status.toUpperCase()} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    if (r.reason) console.log(`   ${r.reason}`);
    for (const [k, v] of Object.entries(r.metrics)) console.log(`   ${k}: ${v}${r.targets[k] ? `   (target ${r.targets[k]})` : ""}`);
    for (const c of r.cases.filter((x) => !x.ok).slice(0, 8)) console.log(`   ✗ ${c.id}: ${c.detail}`);
  }
  const { readFile } = await import("node:fs/promises");
  try {
    const prev = JSON.parse(await readFile("evals/results/latest.json", "utf8")) as { results: import("@/evals/suites").SuiteResult[] };
    const by = new Map(results.map((r) => [r.suite, r]));
    // Keep previously measured pass/fail suites if the current run omitted or skipped them.
    const merged = prev.results.map((r) => {
      const cur = by.get(r.suite);
      if (!cur) return r;
      if (cur.status === "skipped" && r.status !== "skipped") return r;
      return cur;
    });
    for (const r of results) if (!merged.some((m) => m.suite === r.suite)) merged.push(r);
    results.splice(0, results.length, ...merged);
  } catch { /* no previous run */ }
  const runId = await s.saveRun(results);
  const failed = results.filter((r) => r.status === "fail");
  console.log(`\nRun ${runId}: ${results.filter((r) => r.status === "pass").length} pass, ${failed.length} fail, ${results.filter((r) => r.status === "skipped").length} skipped.`);
  console.log("Saved to evals/results/latest.json — open /evals or /story#architecture to show the live scorecard.");
  process.exit(failed.length ? 1 : 0);
}

/** Writes Promptfoo configs (JSON is valid YAML) from the same datasets, calling /api/eval/* on the running app. */
async function promptfooGen(s: typeof import("@/evals/suites")) {
  const { writeFile, mkdir } = await import("node:fs/promises");
  await mkdir("evals/promptfoo", { recursive: true });
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const provider = (suite: string) => ({ id: "https", label: `lekha-${suite}`, config: { url: `${base}/api/eval/${suite}`, method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer {{env.CRON_SECRET}}" }, body: { id: "{{prompt}}" }, transformResponse: "json" } });
  const cfg = (suite: string, description: string, tests: unknown[]) => ({ description, prompts: ["{{id}}"], providers: [provider(suite)], tests,
    outputPath: `evals/results/promptfoo-${suite}.json` });
  await writeFile("evals/promptfoo/rules.yaml", JSON.stringify(cfg("rules", "Lekha.ai — 30 GST questions: cited answers or 'not sure'", s.RULE_QS.map((q) => ({
    description: q.id, vars: { id: q.id, question: q.question },
    assert: [{ type: "javascript", value: q.trap ? "output.abstained === true" : `output.abstained === false && ${JSON.stringify(q.expect)}.some((c) => output.cited.includes(c))` },
      { type: "javascript", value: "output.abstained === true || output.cited.length > 0" }, { type: "latency", threshold: 15000 }],
  }))), null, 2));
  await writeFile("evals/promptfoo/notices.yaml", JSON.stringify(cfg("notices", "Lekha.ai — 10 notices: Part B / ASMT-11 drafts", s.NOTICE_CASES.map((c) => ({
    description: c.id, vars: { id: c.id }, assert: [{ type: "javascript", value: "output.ok === true" }],
  }))), null, 2));
  const { realCases } = await import("@/evals/bills");
  const bills = [...(await s.ensureBillFiles()), ...realCases()];
  await writeFile("evals/promptfoo/bills.yaml", JSON.stringify(cfg("bills", "Lekha.ai — 50 sample bills: field accuracy and read time", bills.map((c) => ({
    description: c.id, vars: { id: c.id },
    assert: [{ type: "javascript", value: "output.fields.filter((f) => f.verdict === 'correct').length >= 8" }, { type: "javascript", value: "output.ms < 15000" },
      { type: "javascript", value: "!output.fields.some((f) => f.truth === null && f.verdict === 'wrong')" }],
  }))), null, 2));
  console.log("Wrote evals/promptfoo/{rules,notices,bills}.yaml");
}

main().catch((e) => { console.error(e); process.exit(1); });
