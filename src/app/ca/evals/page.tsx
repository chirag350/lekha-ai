import { desc } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireAccountant } from "@/lib/guard";
import { dateTime } from "@/engine/i18n";
import { Panel, PageTitle } from "@/components/app/ui";
import { Stamp } from "@/components/brand";

const ORDER = ["gauntlet", "bills.read", "bills.key", "rules.answers", "rules.retrieval", "notices.drafts", "notices.math"];
type Summary = { title: string; metrics: Record<string, string | number>; targets: Record<string, string>; reason: string | null };
type Case = { id: string; ok: boolean; detail: string; ms?: number };

/** Latest result per evaluation suite (pnpm eval / pnpm eval:promptfoo), against the pitch-deck targets. */
export default async function Evals() {
  await requireAccountant();
  const t = await getTranslations("ca");
  const lang = (await getLocale()) as Lang;
  const rows = await db.select().from(T.evalRuns).orderBy(desc(T.evalRuns.createdAt)).limit(200);
  const latest = ORDER.map((s) => rows.find((r) => r.suite === s)).filter(Boolean) as (typeof rows)[number][];
  return (
    <>
      <PageTitle title={t("evals")} sub={t("evals_sub")} />
      {!latest.length ? <Panel><p className="px-5 py-10 text-center text-ink-2">{t("ev_none")}</p></Panel> : (
        <div className="space-y-3">
          {latest.map((r) => {
            const s = r.summary as Summary, cases = r.cases as Case[];
            const tone = r.status === "pass" ? "leaf" : r.status === "fail" ? "risk" : "ink";
            return (
              <Panel key={r.id}>
                <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4">
                  <div><h2 className="text-[1.1rem] font-semibold">{s.title}</h2>
                    <p className="text-[0.85rem] text-ink-3">{t(r.mode === "ai" ? "ev_ai" : "ev_offline")} · {dateTime(r.createdAt, lang)}</p></div>
                  <Stamp tone={tone} tilt={-2} className="text-[0.68rem]">{t(`ev_${r.status}`)}</Stamp>
                </div>
                {s.reason && <p className="px-5 pt-2 text-[0.92rem] text-ink-2">{s.reason}</p>}
                <dl className="grid gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-3">
                  {Object.entries(s.metrics).map(([k, v]) => (
                    <div key={k}><dt className="text-[0.8rem] text-ink-3">{k}</dt><dd className="tnum text-[1.25rem] font-semibold">{v}</dd>
                      {s.targets[k] && <dd className="text-[0.78rem] text-ink-3">{t("ev_target")}: {s.targets[k]}</dd>}</div>
                  ))}
                  {!Object.keys(s.metrics).length && Object.entries(s.targets).map(([k, v]) => (
                    <div key={k}><dt className="text-[0.8rem] text-ink-3">{k}</dt><dd className="text-[0.95rem]">{t("ev_target")}: {v}</dd></div>
                  ))}
                </dl>
                {!!cases.length && (
                  <details className="border-t border-line">
                    <summary className="cursor-pointer px-5 py-3 text-[0.9rem] font-medium text-royal">{t("ev_cases", { ok: cases.filter((c) => c.ok).length, total: cases.length })}</summary>
                    <ul className="divide-y divide-line">{cases.map((c) => (
                      <li key={c.id} className="flex gap-3 px-5 py-2 text-[0.88rem]"><span className={c.ok ? "text-leaf" : "text-risk"}>{c.ok ? "✓" : "✗"}</span>
                        <span className="min-w-0"><b>{c.id}</b> <span className="text-ink-2">{c.detail}</span>{c.ms ? <span className="tnum text-ink-3"> · {(c.ms / 1000).toFixed(1)} s</span> : null}</span></li>
                    ))}</ul>
                  </details>
                )}
              </Panel>
            );
          })}
        </div>
      )}
      <p className="mt-6 text-[0.88rem] text-ink-3">{t("ev_cmd")}</p>
    </>
  );
}
