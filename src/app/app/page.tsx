import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, CalendarClock, CheckCircle2, FileSpreadsheet, FolderArchive, Receipt, Scale, Truck } from "lucide-react";
import { requireOwner } from "@/lib/guard";
import { homeData } from "@/lib/queries";
import { formatINR } from "@/gst/money";
import { monthName } from "@/engine/i18n";
import type { Lang } from "@/db/schema";
import { Panel, Stat } from "@/components/app/ui";
import { DropZone, SendBillButton } from "@/components/app/DropZone";
import { AskButton } from "@/components/app/AskDrawer";
import { BillList, dmy } from "@/components/app/BillList";
import { HomeCompliance } from "@/components/app/HomeCompliance";
import { counts as complianceCounts } from "@/compliance/tasks";
import { inboxCounts } from "@/compliance/inbox";

export default async function Home() {
  const { business } = await requireOwner();
  const t = await getTranslations("app");
  const lang = (await getLocale()) as Lang;
  const [d, cmp, inbox] = await Promise.all([
    homeData(business.id, business),
    business.complianceProfile ? complianceCounts(business.id) : Promise.resolve({ overdue: 0, week: 0, month: 0 }),
    inboxCounts(business.id),
  ]);
  const data = d.ret?.data as { gstr3b?: { cashTotal: number }; dueDate?: string } | undefined;
  const month = monthName(d.retPeriod, lang);
  const R = (p: number) => formatINR(p, lang);
  const returnWaiting = d.ret?.status === "draft";

  const bills = [
    ...d.toConfirm.map((r) => ({ href: `/app/bills/${r.b.id}`, Icon: Receipt, name: r.b.partyName ?? "—", no: r.b.invoiceNo ?? "", tag: t(`st_${r.b.status}`), dot: "bg-amber-bright" })),
    ...d.toDecide.map((r) => ({ href: `/app/bills/${r.b.id}`, Icon: Scale, name: r.b.partyName ?? "—", no: r.b.invoiceNo ?? "", tag: `${t("rec")}: ${t(`rec_${r.dec!.recommendation}`)}`, dot: r.dec!.recommendation === "reject" ? "bg-risk" : "bg-amber-bright" })),
  ];
  const count = bills.length + (returnWaiting ? 1 : 0) + d.eways.length + cmp.overdue + cmp.week + inbox.urgent;

  return (
    <>
      {/* Where things stand, in one sentence, with the two things you can always do. */}
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0" data-tour="status">
          <p className="text-[0.95rem] text-ink-3">{t("status_sub", { name: business.name.replace(/^Demo: /, ""), month })}</p>
          <h1 className="mt-1 flex items-center gap-3 text-[2rem] font-semibold leading-tight tracking-[-0.03em] sm:text-[2.5rem]">
            {count ? t("todo_count", { count }) : <><CheckCircle2 className="size-8 text-safe" strokeWidth={2} />{t("all_done")}</>}
          </h1>
        </div>
        <div className="flex w-full flex-col gap-2.5 min-[480px]:w-auto min-[480px]:flex-row">
          <SendBillButton tour="send" />
          <span className="hidden lg:contents"><AskButton label={t("ask")} /></span>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4" data-tour="money">
        <Stat label={t("safe")} value={R(d.credit.safe)} note={t("safe_d")} tone="safe" href="/app/credit" />
        <Stat label={t("risk")} value={R(d.credit.risk)} note={t("risk_d")} tone="risk" href="/app/credit" />
        <Stat label={t("unchecked")} value={R(d.credit.unchecked)} note={t("unchecked_d")} tone="muted" href="/app/credit" />
        <Stat label={t("cash")} value={R(data?.gstr3b?.cashTotal ?? 0)} note={t("cash_d")} href={`/app/return/${d.retPeriod}`} />
      </dl>

      {/* Quick module radar so owners can see every area at a glance without hunting in menus */}
      <nav aria-label={t("home")} className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Link href="/app/compliance" className={`lift flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-[0.92rem] font-medium ring-1 ${cmp.overdue ? "bg-risk-soft/60 text-risk ring-risk/30" : cmp.week ? "bg-amber-soft/70 text-amber ring-[#e6c46a]" : "bg-card text-ink ring-line"}`}>
          <span className="truncate">{t("compliance")}</span>
          <span className="tnum shrink-0 rounded-full bg-card/90 px-2 py-0.5 text-[0.78rem] font-semibold ring-1 ring-black/5">{cmp.overdue + cmp.week}</span>
        </Link>
        <Link href="/app/compliance/inbox" className={`lift flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-[0.92rem] font-medium ring-1 ${inbox.urgent ? "bg-amber-soft/70 text-amber ring-[#e6c46a]" : "bg-card text-ink ring-line"}`}>
          <span className="truncate">{t("inbox")}</span>
          <span className="tnum shrink-0 rounded-full bg-card/90 px-2 py-0.5 text-[0.78rem] font-semibold ring-1 ring-black/5">{inbox.urgent}</span>
        </Link>
        <Link href="/app/bills?f=problems" className={`lift flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-[0.92rem] font-medium ring-1 ${bills.length ? "bg-blue-soft/70 text-blue ring-blue/25" : "bg-card text-ink ring-line"}`}>
          <span className="truncate">{t("bills")}</span>
          <span className="tnum shrink-0 rounded-full bg-card/90 px-2 py-0.5 text-[0.78rem] font-semibold ring-1 ring-black/5">{bills.length}</span>
        </Link>
        <Link href="/app/trucks" className={`lift flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-[0.92rem] font-medium ring-1 ${d.eways.length ? "bg-amber-soft/70 text-amber ring-[#e6c46a]" : "bg-card text-ink ring-line"}`}>
          <span className="truncate">{t("trucks")}</span>
          <span className="tnum shrink-0 rounded-full bg-card/90 px-2 py-0.5 text-[0.78rem] font-semibold ring-1 ring-black/5">{d.eways.length}</span>
        </Link>
      </nav>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="min-w-0 space-y-5 lg:col-span-3">
          {returnWaiting && (
            <Link href={`/app/return/${d.retPeriod}`} data-tour="return" className="lift group block rounded-[20px] bg-mark-soft p-5 ring-1 ring-[#f0dc8a] sm:p-6">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mark text-ink"><FileSpreadsheet className="size-6" strokeWidth={1.75} /></span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[1.25rem] font-semibold leading-snug">{t("return_card", { month })}</h2>
                  <p className="mt-1 text-ink-2">{t("return_card_d")}</p>
                  {data?.dueDate && <p className="mt-2 inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-amber"><CalendarClock className="size-4" strokeWidth={2} />{t("due_on", { date: dmy(data.dueDate) })}</p>}
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <span className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-band px-5 font-medium text-band-ink transition-colors group-hover:bg-band-2 sm:inline-flex">
                  {t("open_return")}<ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          )}
          {d.ret && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-card px-5 py-3.5 ring-1 ring-line">
              <span className="text-[0.92rem] text-ink-2">{t("export_zip_d")}</span>
              <a href={`/api/export/${business.id}/${d.retPeriod}/compliance-pack.zip`} className="press inline-flex min-h-10 items-center gap-2 rounded-full bg-ground px-4 text-[0.9rem] font-semibold text-ink ring-1 ring-line-strong hover:bg-ground-2">
                <FolderArchive className="size-4" />{t("export_zip")}
              </a>
            </div>
          )}

          <div data-tour="bills"><Panel title={bills.length ? `${t("check_bills")} · ${bills.length}` : t("check_bills")}>
            {bills.length ? (
              <ul className="divide-y divide-line">
                {bills.slice(0, 7).map((x) => (
                  <li key={x.href}>
                    <Link href={x.href} className="group flex min-h-16 items-center gap-3 px-5 py-3 transition-colors duration-150 hover:bg-ground">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ground text-ink-2"><x.Icon className="size-[18px]" strokeWidth={1.75} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{x.name}<span className="mono ml-2 text-[0.8rem] font-normal text-ink-3">{x.no}</span></span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[0.88rem] text-ink-2"><span className={`size-2 shrink-0 rounded-full ${x.dot}`} />{x.tag}</span>
                      </span>
                      <span className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-3.5 text-[0.88rem] font-medium ring-1 ring-line-strong transition-colors group-hover:bg-band group-hover:text-band-ink group-hover:ring-band">
                        {t("open_tab")}<ArrowRight className="size-3.5" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="flex items-center gap-2 px-5 py-8 text-ink-2"><CheckCircle2 className="size-5 text-safe" strokeWidth={1.75} />{t("todo_none")}</p>}
          </Panel></div>
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-2">
          <HomeCompliance business={business} urgentMail={inbox.urgent} />
          <DropZone compact />
          <Link href="/app/trucks" className="lift flex items-center gap-4 rounded-[20px] bg-card p-5 ring-1 ring-line hover:ring-line-strong">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ground text-ink"><Truck className="size-6" strokeWidth={1.75} /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t("trucks_title")}</span>
              <span className={`block text-[0.9rem] ${d.eways.length ? "text-amber" : "text-ink-3"}`}>{t("goods_d", { count: d.eways.length })}</span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-ink-3" />
          </Link>
        </div>
      </div>

      <Panel title={t("recent")} className="mt-8" action={<Link href="/app/bills" className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[0.9rem] font-medium ring-1 ring-line-strong hover:ring-ink-3">{t("see_all")}<ArrowRight className="size-3.5" /></Link>}>
        <BillList rows={d.recent} />
      </Panel>
    </>
  );
}
