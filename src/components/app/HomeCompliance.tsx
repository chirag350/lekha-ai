import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, CalendarCheck } from "lucide-react";
import type { Lang } from "@/db/schema";
import type { Business } from "@/engine/ctx";
import { daysBetween, todayIST } from "@/gst/period";
import { CUSTOM, MAIL } from "@/compliance/library";
import { renewKind } from "@/compliance/text";
import { ensureTasksSynced, upcoming } from "@/compliance/tasks";
import { inboxCounts } from "@/compliance/inbox";
import { Chip } from "@/components/brand";
import { DateLeaf } from "./compliance-ui";

/** Home: the next three compliance dates, or the invitation to set it up. */
export async function HomeCompliance({ business, urgentMail }: { business: Business; urgentMail?: number }) {
  const t = await getTranslations("cmp");
  const tl = await getTranslations("cmp_lib");
  const lang = (await getLocale()) as Lang;
  if (!business.complianceProfile) {
    return (
      <Link href="/app/compliance" data-tour="compliance" className="lift group block rounded-[20px] bg-band p-5 text-band-ink">
        <span className="flex items-center gap-2 text-[0.92rem] text-band-ink/70"><CalendarCheck className="size-4 text-mark" />{t("title")}</span>
        <span className="mt-2 block text-[1.15rem] font-semibold leading-snug">{t("home_setup")}</span>
        <span className="mt-1 block text-[0.92rem] text-band-ink/70">{t("home_setup_d")}</span>
        <span className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-mark px-5 font-medium text-ink">{t("home_setup_go")}<ArrowRight className="size-4" /></span>
      </Link>
    );
  }
  const today = todayIST();
  await ensureTasksSynced(business, today);
  const [rows, mailUrgent] = await Promise.all([
    upcoming(business.id, 30, today),
    urgentMail !== undefined ? Promise.resolve(urgentMail) : inboxCounts(business.id).then((c) => c.urgent),
  ]);
  const late = rows.filter((r) => r.dueDate < today).length;
  const title = (code: string, own: string | null) => (code === MAIL || code === CUSTOM ? own ?? "—" : renewKind(code) ? t("renew", { licence: t(`lic_${renewKind(code)}`) }) : tl(`${code}.t`));
  return (
    <section data-tour="compliance" className="overflow-hidden rounded-[20px] bg-card ring-1 ring-line">
      <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-5 py-3">
        <h2 className="flex items-center gap-2 text-[1.05rem] font-semibold"><CalendarCheck className="size-[18px] text-ink-2" strokeWidth={1.75} />{t("title")}</h2>
        {late > 0 ? <Chip tone="risk">{t("overdue_n", { count: late })}</Chip> : mailUrgent > 0 ? <Chip tone="amber">{t("mail_urgent_n", { count: mailUrgent })}</Chip> : null}
      </div>
      {rows.length ? (
        <ul className="divide-y divide-line">
          {rows.slice(0, 3).map((r) => {
            const n = daysBetween(today, r.dueDate);
            return (
              <li key={r.id}><Link href="/app/compliance" className="flex items-center gap-3 px-5 py-3 hover:bg-ground">
                <DateLeaf iso={r.dueDate} lang={lang} tone={n < 0 ? "late" : n <= 7 ? "soon" : "later"} />
                <span className="min-w-0 flex-1 text-[0.95rem] font-medium leading-snug">{title(r.code, r.title)}</span>
              </Link></li>
            );
          })}
        </ul>
      ) : <p className="px-5 py-6 text-[0.95rem] text-ink-2">{t("nothing_30")}</p>}
      <Link href="/app/compliance" className="flex min-h-12 items-center justify-between border-t border-line px-5 text-[0.93rem] font-medium hover:bg-ground">
        {rows.length > 3 ? t("see_all_n", { count: rows.length }) : t("see_calendar")}<ArrowRight className="size-4 text-ink-3" />
      </Link>
    </section>
  );
}
