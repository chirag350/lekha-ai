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
import { Panel, PageTitle } from "@/components/app/ui";
import { Stamp } from "@/components/brand";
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
  rows.sort((x, y) => (x.r?.status === "draft" ? 0 : 1) - (y.r?.status === "draft" ? 0 : 1) || y.risk - x.risk);
  const R = (p: number) => formatINR(p, lang);
  return (
    <>
      <PageTitle title={t("title")} sub={`${t("sub")} · ${monthName(period, lang)}`} />
      {!rows.length ? <Panel><p className="px-5 py-10 text-center text-ink-2">{t("none")}</p></Panel> : (
        <div className="space-y-3">
          {rows.map(({ b, r, risk, sales, cash }) => (
            <Panel key={b.id}>
              <div className="grid items-center gap-4 p-5 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
                <div className="min-w-0">
                  <Link href={`/ca/client/${b.id}/${period}`} className="block truncate text-[1.1rem] font-medium hover:underline">{b.name.replace(/^Demo: /, "")}</Link>
                  <div className="text-[0.85rem] text-ink-3">{b.gstin ?? "—"}</div>
                </div>
                <div><div className="text-[0.8rem] text-ink-3">{t("sales")}</div><div className="tnum font-medium">{R(sales)}</div></div>
                <div><div className="text-[0.8rem] text-ink-3">{t("cash")}</div><div className="tnum font-medium">{R(cash)}</div></div>
                <div><div className="text-[0.8rem] text-ink-3">{t("risk")}</div><div className={`tnum font-medium ${risk ? "text-risk" : ""}`}>{R(risk)}</div></div>
                <div className="flex items-center gap-3 md:justify-end">
                  {r ? <Stamp tone={r.status === "filed" ? "leaf" : r.status === "approved" ? "royal" : "turmeric"} tilt={-3} className="text-[0.66rem]">{ta(r.status === "filed" ? "filed" : r.status === "approved" ? "approved" : "draft")}</Stamp> : <span className="text-ink-3">—</span>}
                  {r?.status === "draft" && <div className="w-36"><ApproveBox period={period} returnId={r.id} mode="accountant" /></div>}
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
