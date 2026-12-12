import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, inArray, isNotNull } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { dateTime, monthName } from "@/engine/i18n";
import { SimBadge, Wordmark } from "@/components/brand";
import { SIM_BADGE } from "@/portal/badge";
import { LangSwitch } from "@/components/LangSwitch";
import { portalFailuresLeft } from "@/portal";
import { demoControlsAllowed } from "./actions";
import { DemoControls } from "./DemoControls";

const EVENTS = ["demo.portal_failure_armed", "return.portal_retry_queued", "return.filed_simulated", "gstr1.filed_simulated", "eway.generated_simulated",
  "eway.extended_simulated", "gstr2b.recompute_simulated", "notice.reply_signed_simulated"] as const;

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Simulated GST Portal — Lekha.ai · Bills, taxes and deadlines for Indian businesses",
};

/** Everything the government side would do, simulated and labelled. Business names only; no bill contents. */
export default async function MockPortal() {
  const t = await getTranslations("mock");
  const lang = (await getLocale()) as Lang;
  const ewbs = await db.select({ e: T.ewayBills, name: T.businesses.name }).from(T.ewayBills).innerJoin(T.businesses, eq(T.businesses.id, T.ewayBills.businessId))
    .where(isNotNull(T.ewayBills.simRef)).orderBy(desc(T.ewayBills.generatedAt)).limit(30);
  const filings = await db.select({ r: T.gstReturns, name: T.businesses.name }).from(T.gstReturns).innerJoin(T.businesses, eq(T.businesses.id, T.gstReturns.businessId))
    .where(isNotNull(T.gstReturns.simRef)).orderBy(desc(T.gstReturns.filedAt)).limit(30);
  const gstr1 = await db.select({ r: T.gstReturns, name: T.businesses.name }).from(T.gstReturns).innerJoin(T.businesses, eq(T.businesses.id, T.gstReturns.businessId))
    .where(isNotNull(T.gstReturns.gstr1Ref)).orderBy(desc(T.gstReturns.gstr1FiledAt)).limit(30);
  const replies = await db.select({ n: T.notices, name: T.businesses.name }).from(T.notices).innerJoin(T.businesses, eq(T.businesses.id, T.notices.businessId))
    .where(isNotNull(T.notices.simRef)).orderBy(desc(T.notices.approvedAt)).limit(30);
  const showDemo = await demoControlsAllowed();
  const armed = showDemo ? await portalFailuresLeft() : 0;
  const events = showDemo ? await db.select({ a: T.auditLog, name: T.businesses.name }).from(T.auditLog).leftJoin(T.businesses, eq(T.businesses.id, T.auditLog.businessId))
    .where(inArray(T.auditLog.action, [...EVENTS])).orderBy(desc(T.auditLog.createdAt)).limit(10) : [];
  const mask = (n: string) => (n.startsWith("Demo:") ? n : `${n.slice(0, 2)}${"•".repeat(Math.max(3, n.length - 2))}`);
  return (
    <main className="min-h-dvh bg-ground">
      <div className="bg-sim py-2 text-center text-[0.95rem] font-bold uppercase tracking-[0.12em] text-white">{SIM_BADGE}</div>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between"><Link href="/"><Wordmark /></Link><LangSwitch /></div>
        <h1 className="headline mt-10 text-[clamp(2rem,5vw,3rem)]">{t("title")}</h1>
        <p className="mt-3 max-w-2xl text-[1.1rem] text-ink-2">{t("sub")}</p>
        {showDemo && (
          <section className="mt-8 rounded-[var(--radius)] bg-card p-5 ring-1 ring-line">
            <h2 className="text-[1.3rem] font-semibold">{t("demo_title")}</h2>
            <p className="mt-1 max-w-2xl text-ink-2">{t("demo_sub")}</p>
            <div className="mt-4"><DemoControls armed={armed} /></div>
            <ol className="mt-5 divide-y divide-line rounded-xl bg-ground ring-1 ring-line">
              {events.map(({ a, name }) => (
                <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-2.5 text-[0.93rem]">
                  <span className={a.action === "return.portal_retry_queued" ? "font-medium text-risk" : a.action.startsWith("demo.") ? "font-medium text-band" : ""}>
                    {t(`ev_${a.action.replace(/\./g, "_")}`)}{name ? <span className="text-ink-3"> · {mask(name)}</span> : null}
                  </span>
                  <span className="tnum text-[0.85rem] text-ink-3">{dateTime(a.createdAt, lang)}</span>
                </li>
              ))}
              {!events.length && <li className="px-4 py-4 text-ink-3">{t("none")}</li>}
            </ol>
          </section>
        )}
        {[{ title: t("ewb"), rows: ewbs.map(({ e, name }) => [e.simRef!, mask(name), e.vehicleNo ?? "—", e.validUntil ? dateTime(e.validUntil, lang) : "—"]), head: [t("ref"), t("business"), t("vehicle"), t("valid")] },
          { title: t("filings"), rows: filings.map(({ r, name }) => [r.simRef!, mask(name), monthName(r.period, lang), r.filedAt ? dateTime(r.filedAt, lang) : "—"]), head: [t("ref"), t("business"), t("period"), t("when")] },
          { title: t("gstr1"), rows: gstr1.map(({ r, name }) => [r.gstr1Ref!, mask(name), monthName(r.period, lang), r.gstr1FiledAt ? dateTime(r.gstr1FiledAt, lang) : "—"]), head: [t("ref"), t("business"), t("period"), t("when")] },
          { title: t("replies"), rows: replies.map(({ n, name }) => [n.simRef!, mask(name), n.noticeType ?? "—", n.approvedAt ? dateTime(n.approvedAt, lang) : "—"]), head: [t("ref"), t("business"), t("notice"), t("when")] }].map((s) => (
          <section key={s.title} className="mt-10">
            <div className="flex items-center gap-3"><h2 className="text-[1.3rem] font-semibold">{s.title}</h2><SimBadge /></div>
            <div className="mt-3 overflow-x-auto rounded-[var(--radius)] bg-card ring-1 ring-line">
              <table className="w-full min-w-[36rem] text-[0.95rem]">
                <thead><tr className="text-left text-[0.82rem] text-ink-3">{s.head.map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
                <tbody>{s.rows.length ? s.rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className={`px-4 py-2.5 ${j === 0 ? "font-semibold" : ""}`}>{c}</td>)}</tr>)
                  : <tr><td colSpan={4} className="px-4 py-6 text-center text-ink-3">{t("none")}</td></tr>}</tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
