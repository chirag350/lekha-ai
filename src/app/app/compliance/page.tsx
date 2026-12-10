import Link from "next/link";
import { and, desc, eq, gte, isNotNull } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, CalendarCheck, CheckCircle2, ExternalLink, Inbox, Mail } from "lucide-react";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireOwner } from "@/lib/guard";
import { addDays, daysBetween, todayIST } from "@/gst/period";
import { CUSTOM, LIB, MAIL, plan, type Item } from "@/compliance/library";
import { syncTasks, type TaskRow } from "@/compliance/tasks";
import { renewKind } from "@/compliance/text";
import { forwardAddress, inboxCounts } from "@/compliance/inbox";
import { ensureInboxCode } from "@/compliance/setup";
import { Panel, PageTitle } from "@/components/app/ui";
import { Chip } from "@/components/brand";
import { CmpTabs, DateLeaf, longDate, monthYear } from "@/components/app/compliance-ui";
import { AskAbout, ComplianceHeader, CopyText, LicenceForm, ProfileEditor, ProfileForm, RemoveButton, TaskButtons, TaskDateEditor } from "@/components/app/ComplianceClient";

export const maxDuration = 60;

export default async function CompliancePage() {
  const { business } = await requireOwner();
  const t = await getTranslations("cmp");
  const tl = await getTranslations("cmp_lib");
  const lang = (await getLocale()) as Lang;
  const today = todayIST();
  const profile = business.complianceProfile;
  const counts = await inboxCounts(business.id);
  const tabs = <CmpTabs active="dates" labels={{ dates: t("tab_dates"), inbox: t("tab_inbox") }} inboxBadge={counts.urgent} />;

  if (!profile) {
    return (
      <>
        <PageTitle title={t("title")} sub={t("sub")} right={tabs} />
        <Panel title={t("setup_title")}>
          <div className="p-5 sm:p-6">
            <p className="mb-6 max-w-2xl text-ink-2">{t("setup_d")}</p>
            <ProfileForm />
          </div>
        </Panel>
      </>
    );
  }

  await syncTasks(business, today);
  const code = await ensureInboxCode(business.id);
  const [tasks, recentDone, licences, mails] = await Promise.all([
    db.query.complianceTasks.findMany({ where: and(eq(T.complianceTasks.businessId, business.id), eq(T.complianceTasks.status, "open")), orderBy: (x, { asc }) => [asc(x.dueDate)] }),
    db.query.complianceTasks.findMany({ where: and(eq(T.complianceTasks.businessId, business.id), isNotNull(T.complianceTasks.doneAt), gte(T.complianceTasks.doneAt, new Date(Date.now() - 45 * 86400_000))),
      orderBy: (x) => [desc(x.doneAt)], limit: 8 }),
    db.query.licences.findMany({ where: eq(T.licences.businessId, business.id), orderBy: (x, { asc }) => [asc(x.validUntil)] }),
    db.query.inboundEmails.findMany({ where: and(eq(T.inboundEmails.businessId, business.id), eq(T.inboundEmails.status, "done")), orderBy: (x) => [desc(x.receivedAt)], limit: 3 }),
  ]);
  const urgentEnd = addDays(today, 7);
  const soonEnd = addDays(today, 45);
  const urgentSoon = tasks.filter((x) => x.dueDate <= urgentEnd);
  const upcomingSoon = tasks.filter((x) => x.dueDate > urgentEnd && x.dueDate <= soonEnd);
  const soon = [...urgentSoon, ...upcomingSoon];
  const later = tasks.filter((x) => x.dueDate > soonEnd);
  const overdue = soon.filter((x) => x.dueDate < today).length;
  const week = soon.filter((x) => x.dueDate >= today && x.dueDate <= urgentEnd).length;
  const noDate = plan({ p: profile, state: business.stateCode, freq: business.filingFrequency }, today, today).filter((e) => !e.item.dues);

  const lawTag = (code: string): { label: string; cls: string } => {
    if (code === CUSTOM) return { label: "Custom", cls: "bg-mark-soft text-ink ring-1 ring-[#e6c46a]" };
    if (code === MAIL) return { label: "Inbox", cls: "bg-blue-soft text-blue" };
    const area = LIB.get(code)?.area;
    if (area === "gst" || code.startsWith("GST_")) return { label: "GST", cls: "bg-blue-soft text-blue" };
    if (area === "tds" || area === "income_tax") return { label: "TDS / IT", cls: "bg-[#EDE9FE] text-[#5B21B6]" };
    if (area === "payroll") return { label: "PF / Labour", cls: "bg-safe-soft text-safe" };
    if (area === "food" || code.includes("FSSAI")) return { label: "FSSAI", cls: "bg-amber-soft text-amber" };
    if (area === "trade") return { label: "Import / IEC", cls: "bg-[#E0F2FE] text-[#0369A1]" };
    return { label: "Licence / ROC", cls: "bg-ground-2 text-ink-2" };
  };

  const title = (x: TaskRow) => {
    if (x.code === MAIL || x.code === CUSTOM) return x.title ?? "—";
    const kind = renewKind(x.code);
    return kind ? t("renew", { licence: t(`lic_${kind}`) }) : tl(`${x.code}.t`);
  };
  const periodLabel = (x: TaskRow): string | null => {
    const k = x.periodKey;
    if (/^\d{4}-\d{2}$/.test(k)) return monthYear(`${k}-01`, lang);
    if (k.startsWith("Q:")) return t("quarter_to", { month: monthYear(`${k.slice(2)}-01`, lang) });
    if (k.startsWith("H:")) return t("half_to", { month: monthYear(`${k.slice(2)}-01`, lang) });
    if (k.startsWith("FY:")) { const y = Number(k.slice(3)); return t("fy", { fy: `${y}-${String((y + 1) % 100).padStart(2, "0")}` }); }
    return null;
  };
  const whyOf = (x: TaskRow) => {
    const item = LIB.get(x.code);
    const w = item?.why({ p: profile, state: business.stateCode, freq: business.filingFrequency });
    return w ? t(`why_${w}`) : null;
  };
  const state = (x: TaskRow) => {
    if (x.status !== "open") return { tone: "done" as const, chip: <Chip tone="safe">{t(x.status === "done" ? (x.doneVia === "mail" ? "done_mail" : x.doneVia === "lekha" ? "done_lekha" : "done") : "skipped")}</Chip> };
    const n = daysBetween(today, x.dueDate);
    if (n < 0) return { tone: "late" as const, chip: <Chip tone="risk">{t("late_by", { count: -n })}</Chip> };
    if (n === 0) return { tone: "soon" as const, chip: <Chip tone="amber">{t("due_today")}</Chip> };
    return { tone: n <= 7 ? "soon" as const : "later" as const, chip: <Chip tone={n <= 7 ? "amber" : "ink"}>{t("due_in", { count: n })}</Chip> };
  };

  const row = (x: TaskRow) => {
    const item: Item | undefined = LIB.get(x.code);
    const s = state(x);
    const p = periodLabel(x);
    const why = whyOf(x);
    const cat = lawTag(x.code);
    const link = item?.link?.replace("{key}", x.periodKey);
    return (
      <li key={x.id} className={x.code === CUSTOM ? "border-l-4 border-l-mark" : ""}>
        <details className="group">
          <summary className="flex min-h-[4.5rem] cursor-pointer list-none items-center gap-3.5 px-5 py-3 transition-colors duration-150 hover:bg-ground [&::-webkit-details-marker]:hidden">
            <DateLeaf iso={x.dueDate} lang={lang} tone={s.tone} />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-medium leading-snug">{title(x)}</span>
                <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[0.72rem] font-semibold ${cat.cls}`}>{cat.label}</span>
              </span>
              <span className="mt-0.5 block text-[0.88rem] text-ink-3 sm:truncate">{[p, why].filter(Boolean).join(" · ") || longDate(x.dueDate, lang)}</span>
              {/* Phones: the status sits under the text so the title keeps the full width. */}
              <span className="mt-1.5 block sm:hidden">{s.chip}</span>
            </span>
            <span className="hidden shrink-0 sm:block">{s.chip}</span>
          </summary>
          <div className="space-y-3 border-t border-dashed border-line bg-ground/50 px-5 py-4 text-[0.95rem] sm:pl-[5.25rem]">
            {item && <p className="max-w-2xl text-ink-2">{tl(`${x.code}.w`)}</p>}
            {item && <p className="max-w-2xl"><span className="font-medium text-risk">{t("if_missed")}</span> <span className="text-ink-2">{tl(`${x.code}.p`)}</span></p>}
            {x.code === MAIL && <p className="text-ink-2">{t("from_mail")}</p>}
            {x.code === CUSTOM && <p className="text-ink-2">{t("from_custom")}</p>}
            <p className="text-[0.88rem] text-ink-3">{t("due_full", { date: longDate(x.dueDate, lang) })}</p>
            {item && <a href={item.source.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 text-[0.85rem] text-blue hover:underline"><ExternalLink className="mt-0.5 size-3.5 shrink-0" />{item.source.name}</a>}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <TaskButtons id={x.id} status={x.status} canSkip={x.code !== MAIL && x.code !== CUSTOM} />
              {(x.code === CUSTOM || x.code === MAIL) && x.status === "open" && (
                <TaskDateEditor id={x.id} dueDate={x.dueDate} canDelete={x.code === CUSTOM} />
              )}
              {link && <Link href={link} className="press inline-flex min-h-10 items-center gap-1.5 rounded-full bg-card px-4 text-[0.9rem] font-medium ring-1 ring-line-strong hover:ring-ink-3">{t("open_in_lekha")}<ArrowRight className="size-3.5" /></Link>}
              {x.emailId && <Link href={`/app/compliance/inbox/${x.emailId}`} className="press inline-flex min-h-10 items-center gap-1.5 rounded-full bg-card px-4 text-[0.9rem] font-medium ring-1 ring-line-strong hover:ring-ink-3"><Mail className="size-3.5" />{t("see_mail")}</Link>}
              {item && <AskAbout text={t("ask_about", { what: tl(`${x.code}.t`) })} label={t("ask_lekha")} />}
            </div>
          </div>
        </details>
      </li>
    );
  };

  // Later dates, grouped by month.
  const byMonth = new Map<string, TaskRow[]>();
  for (const x of later) byMonth.set(x.dueDate.slice(0, 7), [...(byMonth.get(x.dueDate.slice(0, 7)) ?? []), x]);
  const summary = [t(`entity_${profile.entity}`), t(`staff_${profile.staff}`), t(`gst_${profile.gst}`), t(`to_${profile.turnover}`),
    ...(profile.food !== "none" ? [t(`food_${profile.food}`)] : []), ...(profile.tds ? [t("q_tds")] : []), ...(profile.trade ? [t("q_trade")] : []), ...(profile.factory ? [t("q_factory")] : [])];

  return (
    <>
      <PageTitle title={t("title")} sub={t("sub")} right={tabs} badge={t("tab_dates")} icon={<CalendarCheck className="size-3.5 text-amber" />} />

      <ComplianceHeader paused={business.remindersPaused}>
        <h2 className="flex items-center gap-2.5 text-[1.5rem] font-semibold tracking-[-0.02em] sm:text-[1.75rem]">
          {overdue + week ? t("status_count", { count: overdue + week }) : <><CheckCircle2 className="size-7 text-safe" strokeWidth={2} />{t("status_clear")}</>}
        </h2>
        <div className="flex flex-wrap gap-2">
          {overdue > 0 && <Chip tone="risk" size="md">{t("overdue_n", { count: overdue })}</Chip>}
          {week > 0 && <Chip tone="amber" size="md">{t("week_n", { count: week })}</Chip>}
          <Chip tone="ink" size="md">{t("tracked_n", { count: tasks.length })}</Chip>
        </div>
      </ComplianceHeader>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="min-w-0 space-y-5 lg:col-span-3">
          {urgentSoon.length > 0 && (
            <section className="min-w-0 overflow-hidden rounded-[20px] bg-[#FFFDF7] ring-1 ring-[#F0C869]">
              <div className="flex min-h-13 items-center justify-between gap-3 border-b border-[#F3DFA6] bg-mark-soft/45 px-5 py-3">
                <h2 className="text-[1.02rem] font-semibold text-ink">{t("status_count", { count: urgentSoon.length })}</h2>
                {overdue > 0 ? <Chip tone="risk">{t("overdue_n", { count: overdue })}</Chip> : <Chip tone="amber">{t("week_n", { count: week })}</Chip>}
              </div>
              <ul className="divide-y divide-[#F3E9C9]">{urgentSoon.map(row)}</ul>
            </section>
          )}

          <Panel title={t("next_45")}>
            {upcomingSoon.length ? <ul className="divide-y divide-line">{upcomingSoon.map(row)}</ul>
              : <p className="flex items-center gap-2 px-5 py-8 text-ink-2"><CheckCircle2 className="size-5 text-safe" strokeWidth={1.75} />{t("nothing_soon")}</p>}
          </Panel>

          {byMonth.size > 0 && (
            <Panel title={t("later")}>
              <div className="divide-y divide-line">
                {[...byMonth.entries()].map(([m, rows]) => (
                  <details key={m} className="group/m">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 hover:bg-ground [&::-webkit-details-marker]:hidden">
                      <span className="font-medium">{monthYear(`${m}-01`, lang)}</span>
                      <span className="flex items-center gap-2 text-[0.9rem] text-ink-3">{t("n_things", { count: rows.length })}<ArrowRight className="size-4 transition-transform duration-150 group-open/m:rotate-90" /></span>
                    </summary>
                    <ul className="divide-y divide-line border-t border-line">{rows.map(row)}</ul>
                  </details>
                ))}
              </div>
            </Panel>
          )}

          {recentDone.length > 0 && (
            <Panel title={t("done_recent")}>
              <ul className="divide-y divide-line">{recentDone.map(row)}</ul>
            </Panel>
          )}
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-2">
          {/* The inbox: the second half of compliance. */}
          <section className="overflow-hidden rounded-[20px] bg-band text-band-ink" data-tour="cmp-inbox">
            <div className="p-5">
              <div className="flex items-center gap-2 text-[0.92rem] text-band-ink/70"><Inbox className="size-4 text-mark" />{t("inbox_card")}</div>
              <p className="mt-2 text-[1.05rem] leading-snug">{t("inbox_card_d")}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-band-2 p-2 pl-4">
                <span className="mono min-w-0 flex-1 truncate text-[0.98rem] text-mark">{forwardAddress(code)}</span>
                <CopyText text={forwardAddress(code)} label={t("copy")} />
              </div>
            </div>
            {mails.length > 0 && (
              <ul className="divide-y divide-white/10 border-t border-white/10">
                {mails.map((m) => (
                  <li key={m.id}><Link href={`/app/compliance/inbox/${m.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-band-2">
                    <span className={`size-2 shrink-0 rounded-full ${m.summary?.urgency === "act_now" ? "bg-[#ff8a73]" : m.summary?.urgency === "soon" ? "bg-amber-bright" : "bg-band-ink/40"}`} />
                    <span className="min-w-0 flex-1 truncate text-[0.95rem]">{m.summary?.title ?? m.subject}</span>
                  </Link></li>
                ))}
              </ul>
            )}
            <Link href="/app/compliance/inbox" className="flex min-h-12 items-center justify-between border-t border-white/10 px-5 text-[0.95rem] font-medium hover:bg-band-2">
              {t("open_inbox")}<ArrowRight className="size-4 text-mark" />
            </Link>
          </section>

          <Panel title={t("licences")}>
            {profile.food !== "none" && (
              <div className="border-b border-risk/20 bg-risk-soft/60 px-5 py-3.5 text-[0.88rem] leading-snug">
                <p className="font-semibold text-risk">₹20,000 FSSAI fine protection active</p>
                <p className="mt-1 text-ink-2">T-30/T-7/T-1 alerts track your annual FoSCoS fee (avoiding post-April 2026 automatic deemed suspension) and Form D-1 due 31 May (₹100/day capped at 5× annual fee, even at ₹0 turnover).</p>
              </div>
            )}
            {licences.length > 0 && (
              <ul className="divide-y divide-line">
                {licences.map((l) => {
                  const n = l.validUntil ? daysBetween(today, l.validUntil) : null;
                  return (
                    <li key={l.id} className="flex items-center gap-3 py-2.5 pl-5 pr-2">
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{t(`lic_${l.kind}`)}</span>
                        <span className="block truncate text-[0.85rem] text-ink-3"><span className="mono">{l.number ?? "—"}</span>{l.validUntil && ` · ${t("valid_till", { date: longDate(l.validUntil, lang) })}`}</span>
                      </span>
                      {n !== null && (n < 0 ? <Chip tone="risk">{t("expired")}</Chip> : n <= 60 ? <Chip tone="amber">{t("due_in", { count: n })}</Chip> : <Chip tone="safe">{t("valid")}</Chip>)}
                      <RemoveButton id={l.id} kind="licence" label={t("remove")} />
                    </li>
                  );
                })}
              </ul>
            )}
            <div className={`px-5 py-4 ${licences.length ? "border-t border-line" : ""}`}>
              {!licences.length && <p className="mb-3 text-[0.92rem] text-ink-2">{t("lic_empty")}</p>}
              <LicenceForm />
            </div>
          </Panel>

          {noDate.length > 0 && (
            <Panel title={t("also_check")}>
              <ul className="divide-y divide-line">
                {noDate.map((e) => (
                  <li key={e.item.code}>
                    <details className="group">
                      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 hover:bg-ground [&::-webkit-details-marker]:hidden">
                        <span className="font-medium leading-snug">{tl(`${e.item.code}.t`)}</span>
                        <ArrowRight className="size-4 shrink-0 text-ink-3 transition-transform duration-150 group-open:rotate-90" />
                      </summary>
                      <div className="space-y-2 px-5 pb-4 text-[0.93rem]">
                        <p className="text-ink-2">{tl(`${e.item.code}.w`)}</p>
                        <p><span className="font-medium text-risk">{t("if_missed")}</span> <span className="text-ink-2">{tl(`${e.item.code}.p`)}</span></p>
                        <a href={e.item.source.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 text-[0.85rem] text-blue hover:underline"><ExternalLink className="mt-0.5 size-3.5 shrink-0" />{e.item.source.name}</a>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title={t("your_answers")}><ProfileEditor profile={profile} summary={summary} /></Panel>
          <p className="px-1 text-[0.82rem] leading-relaxed text-ink-3">{t("disclaimer")}</p>
        </div>
      </div>
    </>
  );
}
