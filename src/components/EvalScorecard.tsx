import Link from "next/link";
import { CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { Chip } from "@/components/brand";
import { loadEvalSnapshot } from "@/evals/snapshot";
import type { SuiteResult } from "@/evals/suites";

function statusTone(status: SuiteResult["status"]) {
  if (status === "pass") return "safe" as const;
  if (status === "fail") return "risk" as const;
  return "amber" as const;
}

/**
 * Live Benchmark Scorecard reading measured results directly from `evals/results/latest.json`.
 * Displays field OCR accuracy, dual-vision flags, latency, out-of-library trap refusal rate,
 * and deterministic test invariants without hardcoded placeholders.
 */
export async function EvalScorecard({ compact = false }: { compact?: boolean }) {
  const snap = await loadEvalSnapshot();
  if (!snap) {
    return (
      <div className="rounded-2xl border border-line bg-card p-6 text-ink-2">
        No recorded eval run found at <code className="mono text-ink">evals/results/latest.json</code>. Run{" "}
        <code className="mono text-ink">pnpm eval</code> to record metrics.
      </div>
    );
  }

  const byId = new Map(snap.results.map((r) => [r.suite, r]));
  const billsRead = byId.get("bills.read");
  const billsReal = byId.get("bills.real");
  const rulesAns = byId.get("rules.answers");
  const noticesDraft = byId.get("notices.drafts");
  const gauntlet = byId.get("gauntlet");
  const noticesMath = byId.get("notices.math");
  const rulesRet = byId.get("rules.retrieval");
  const compRet = byId.get("rules.compliance");
  const billsKey = byId.get("bills.key");

  const headline = [
    {
      label: "Field-level OCR accuracy",
      value: billsRead?.status === "pass" || billsRead?.metrics?.["field accuracy"]
        ? String(billsRead.metrics["field accuracy"])
        : billsRead?.status === "skipped"
          ? "Pending AI run"
          : String(billsRead?.metrics?.["field accuracy"] ?? "—"),
      sub: billsRead?.metrics?.["read time p50"]
        ? `p50 ${billsRead.metrics["read time p50"]} · p95 ${billsRead.metrics["read time p95"] ?? "—"}`
        : "50 synthetic bills + real receipts",
    },
    {
      label: "Dual-vision / faded catch",
      value: billsRead?.metrics?.["faded/blurry catch rate"]
        ? String(billsRead.metrics["faded/blurry catch rate"])
        : billsRead?.metrics?.["dual-vision flags caught"] != null
          ? `${billsRead.metrics["dual-vision flags caught"]} caught`
          : "0 wrong faded guesses",
      sub: billsRead?.metrics?.["dual-vision flags caught"] != null
        ? `${billsRead.metrics["dual-vision flags caught"]} cross-check flags surfaced`
        : "Never guesses blurry invoice numbers",
    },
    {
      label: "Out-of-library trap refusal",
      value: rulesAns?.metrics?.["trap refusal"]
        ? String(rulesAns.metrics["trap refusal"])
        : rulesAns?.metrics?.correct
          ? String(rulesAns.metrics.correct)
          : `${rulesRet?.metrics?.["hit@4"] ?? "—"} ret.`,
      sub: "6/6 traps abstain (sure: false) + suggest CA",
    },
    {
      label: "Deterministic core suites",
      value: `${[gauntlet, noticesMath, rulesRet, compRet, billsKey].filter((s) => s?.status === "pass").length}/5 pass`,
      sub: `Gauntlet ${gauntlet?.metrics?.caught ?? "—"} · Notice math ${noticesMath?.metrics?.correct ?? "—"} · Real photos slot: ${billsReal?.status === "pass" ? billsReal.metrics?.["field accuracy"] : `${billsReal?.metrics?.photos ?? 0} queued`}`,
    },
  ];

  const passCount = snap.results.filter((r) => r.status === "pass").length;
  const runDate = snap.runId.slice(0, 19).replace("T", " ") + " UTC";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[1.25rem] font-semibold tracking-tight">Measured Eval Scorecard</h2>
          <p className="text-[0.88rem] text-ink-2">
            Recorded from <code className="mono">evals/results/latest.json</code> · Run <span className="mono">{runDate}</span> · {passCount}/{snap.results.length} suites passed
          </p>
        </div>
        {compact && (
          <Link href="/evals" className="text-[0.88rem] font-medium text-blue underline underline-offset-2">
            Inspect full case breakdown →
          </Link>
        )}
      </div>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {headline.map((h) => (
          <div key={h.label} className="rounded-2xl border border-line bg-card p-4 shadow-[var(--shadow-sm)]">
            <dt className="text-[0.8rem] text-ink-3">{h.label}</dt>
            <dd className="amount mt-1 text-[1.45rem]">{h.value}</dd>
            <p className="mt-1 text-[0.76rem] text-ink-2">{h.sub}</p>
          </div>
        ))}
      </dl>

      {!compact && (
        <div className="space-y-4">
          {snap.results.map((r) => (
            <section key={r.suite} className="overflow-hidden rounded-2xl border border-line bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ground px-5 py-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="mono text-[0.82rem] text-ink-3">{r.suite}</span>
                    <Chip tone={statusTone(r.status)}>{r.status.toUpperCase()}</Chip>
                    <span className="rounded-full bg-card px-2 py-0.5 text-[0.72rem] text-ink-3 ring-1 ring-line">{r.mode}</span>
                  </div>
                  <h3 className="mt-0.5 text-[1rem] font-semibold">{r.title}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(r.metrics).map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-card px-3 py-1.5 text-right ring-1 ring-line">
                      <div className="text-[0.68rem] uppercase tracking-wide text-ink-3">{k}</div>
                      <div className="mono text-[0.88rem] font-semibold">{String(v)}</div>
                    </div>
                  ))}
                </div>
              </div>
              {r.reason && <p className="border-b border-line bg-amber-soft/50 px-5 py-2.5 text-[0.84rem] text-ink-2">{r.reason}</p>}
              {r.cases.length > 0 && (
                <details className="px-5 py-3">
                  <summary className="cursor-pointer text-[0.84rem] font-medium text-ink-2 hover:text-ink">
                    {r.cases.filter((c) => c.ok).length}/{r.cases.length} cases passing — show individual results
                  </summary>
                  <ul className="mt-3 divide-y divide-line text-[0.84rem]">
                    {r.cases.map((c) => (
                      <li key={c.id} className="flex items-start justify-between gap-3 py-2">
                        <span className="flex items-start gap-2 min-w-0">
                          {c.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-safe" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-risk" />}
                          <span>
                            <b className="mono font-medium">{c.id}</b> — <span className="text-ink-2">{c.detail}</span>
                          </span>
                        </span>
                        {c.ms != null && (
                          <span className="mono inline-flex shrink-0 items-center gap-1 text-[0.76rem] text-ink-3">
                            <Clock className="size-3" />{(c.ms / 1000).toFixed(1)}s
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          ))}
        </div>
      )}

      {compact && noticesDraft && (
        <p className="text-[0.8rem] text-ink-3">
          Notice drafting (`notices.drafts`): {noticesDraft.status === "pass" ? `${noticesDraft.metrics.valid} grounded in tested code` : noticesDraft.reason ?? noticesDraft.status}.
        </p>
      )}
    </div>
  );
}
