import Link from "next/link";
import { desc, eq, inArray } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireAccountant } from "@/lib/guard";
import { formatINR } from "@/gst/money";
import { noticeClock } from "@/gst/notices";
import { Panel, PageTitle } from "@/components/app/ui";
import { Stamp } from "@/components/brand";
import { dmy } from "@/components/app/BillList";

/** Notices across all clients, most urgent first. */
export default async function Notices() {
  const acc = await requireAccountant();
  const t = await getTranslations("ca");
  const lang = (await getLocale()) as Lang;
  const bizIds = (await db.query.accountantLinks.findMany({ where: eq(T.accountantLinks.accountantId, acc.id) })).map((l) => l.businessId);
  const rows = bizIds.length ? await db.select({ n: T.notices, name: T.businesses.name }).from(T.notices).innerJoin(T.businesses, eq(T.businesses.id, T.notices.businessId))
    .where(inArray(T.notices.businessId, bizIds)).orderBy(desc(T.notices.createdAt)).limit(100) : [];
  const now = new Date();
  const list = rows.filter((r) => r.n.noticeType).map((r) => ({ ...r, clock: noticeClock(r.n.noticeType!, r.n.issuedOn!, now) }))
    .sort((a, b) => Number(a.n.status === "replied") - Number(b.n.status === "replied") || a.clock.msLeft - b.clock.msLeft);
  return (
    <>
      <PageTitle title={t("notices")} sub={t("notices_sub")} />
      <Panel>
        <ul className="divide-y divide-line">
          {list.map(({ n, name, clock }) => (
            <li key={n.id}>
              <Link href={`/ca/notices/${n.id}`} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-5 py-4 hover:bg-paper-2/50">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{name.replace(/^Demo: /, "")} · {n.noticeType}</span>
                  <span className="block text-[0.88rem] text-ink-3">{n.refNo ?? "—"} · {t("drc03")}: <span className="tnum">{formatINR(n.drc03Paise, lang)}</span></span>
                </span>
                <span className="text-right text-[0.9rem]">
                  {n.status === "replied"
                    ? <Stamp tone="leaf" tilt={-2} className="text-[0.62rem]">{t("st_replied")}</Stamp>
                    : <span className={clock.overdue || clock.daysLeft <= 2 ? "font-semibold text-risk" : "text-ink-2"}>
                        {clock.overdue ? t("overdue") : t("days_left", { days: clock.daysLeft })}<span className="block text-ink-3">{dmy(clock.dueOn)}</span></span>}
                </span>
                <ChevronRight className="size-4 text-ink-3" />
              </Link>
            </li>
          ))}
          {!list.length && <li className="px-5 py-10 text-center text-ink-2">{t("notices_none")}</li>}
        </ul>
      </Panel>
    </>
  );
}
