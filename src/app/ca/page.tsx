import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireAccountant } from "@/lib/guard";
import { formatINR } from "@/gst/money";
import { monthName } from "@/engine/i18n";
import { creditTotals } from "@/engine/flows/credit";
import { defaultPeriod, buildReturn } from "@/engine/flows/returns";
import { Panel, PageTitle, Stat } from "@/components/app/ui";
import { Chip } from "@/components/brand";
import { overdueByBusiness } from "@/compliance/tasks";
import { ApproveBox } from "@/components/app/ApproveBox";

export default async function Clients() {
  const acc = await requireAccountant();
  const t = await getTranslations("ca");
  const ta = await getTranslations("app");
  const lang = (await getLocale()) as Lang;
  const period = defaultPeriod();
  const links = await db.select({ b: T.businesses }).from(T.accountantLinks).innerJoin(T.businesses, eq(T.businesses.id, T.accountantLinks.businessId))
    .where(eq(T.accountantLinks.accountantId, acc.id)).orderBy(desc(T.accountantLinks.createdAt));
  const rows = await Promise.all(links.map(async ({ b }) => {
    const r = await buildReturn(b.id, period);
    const c = await creditTotals(b.id, period);
    const g = (r?.data as { gstr3b?: { outward: { taxable: number }; cashTotal: number } } | undefined)?.gstr3b;
    return { b, r, risk: c.risk, sales: g?.outward.taxable ?? 0, cash: g?.cashTotal ?? 0 };
  }));
  const late = await overdueByBusiness(rows.map((x) => x.b.id));
  const tc = await getTranslations("cmp");
  rows.sort((x, y) => (x.r?.status === "draft" ? 0 : 1) - (y.r?.status === "draft" ? 0 : 1) || y.risk - x.risk);
  const R = (p: number) => formatINR(p, lang);
  const waiting = rows.filter((x) => x.r?.status === "draft").length;
  const atRisk = rows.reduce((n, x) => n + x.risk, 0);
  return (
    <>
      <PageTitle title={t("title")} sub={`${monthName(period, lang)} · ${t("clients_help")}`} badge={ta("ca_console")} />
      <dl className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3" data-tour="summary">
        <Stat label={t("sum_clients")} value={String(rows.length)} />
        <Stat label={t("sum_waiting")} value={String(waiting)} tone={waiting ? "ink" : "safe"} />
        <Stat label={t("sum_risk")} value={R(atRisk)} tone={atRisk ? "risk" : "safe"} />
      </dl>
      {!rows.length ? <Panel><p className="px-5 py-10 text-center text-ink-2">{t("none")}</p></Panel> : (
        <ul className="space-y-3" data-tour="clients">
          {rows.map(({ b, r, risk, sales, cash }) => (
            <li key={b.id} className="rounded-[20px] bg-card ring-1 ring-line">
              <div className="grid items-center gap-4 p-5 xl:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ground font-semibold" aria-hidden="true">{b.name.replace(/^Demo: /, "").slice(0, 1)}</span>
                  <div className="min-w-0">
                    <Link href={`/ca/client/${b.id}/${period}`} className="block truncate text-[1.08rem] font-semibold hover:underline">{b.name.replace(/^Demo: /, "")}</Link>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mono truncate text-[0.8rem] text-ink-3">{b.gstin ?? "—"}</span>
                      {(late.get(b.id) ?? 0) > 0 && <Chip tone="risk">{tc("ca_overdue", { count: late.get(b.id)! })}</Chip>}
                      {!b.complianceProfile && <span className="text-[0.78rem] text-ink-3">{tc("ca_no_profile")}</span>}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 xl:contents">
                  <div><div className="text-[0.8rem] text-ink-3">{t("sales")}</div><div className="amount text-[1.05rem]">{R(sales)}</div></div>
                  <div><div className="text-[0.8rem] text-ink-3">{t("cash")}</div><div className="amount text-[1.05rem]">{R(cash)}</div></div>
                  <div><div className="text-[0.8rem] text-ink-3">{t("risk")}</div><div className={`amount text-[1.05rem] ${risk ? "text-risk" : ""}`}>{R(risk)}</div></div>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-line pt-3 xl:justify-end xl:border-0 xl:pt-0">
                  {r ? <Chip tone={r.status === "filed" ? "safe" : r.status === "approved" ? "blue" : "amber"}>{ta(r.status === "filed" ? "filed" : r.status === "approved" ? "approved" : "draft")}</Chip> : <span className="text-ink-3">—</span>}
                  {r?.status === "draft" && <div className="w-40" data-tour="approve"><ApproveBox period={period} returnId={r.id} mode="accountant" /></div>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
