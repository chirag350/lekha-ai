import Link from "next/link";
import { and, desc, eq, inArray } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, Inbox, Mail, Paperclip } from "lucide-react";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireOwner } from "@/lib/guard";
import { env } from "@/lib/env";
import { dateTime } from "@/engine/i18n";
import { forwardAddress, inboxCounts, inboxReady, plusOn } from "@/compliance/inbox";
import { ensureInboxCode } from "@/compliance/setup";
import { Panel, PageTitle } from "@/components/app/ui";
import { Chip } from "@/components/brand";
import { CmpTabs, longDate } from "@/components/app/compliance-ui";
import { AddMailForm, CheckMailButton, CopyText, RemoveButton, SenderForm } from "@/components/app/ComplianceClient";

export const maxDuration = 60;

export default async function InboxPage() {
  const { business } = await requireOwner();
  const t = await getTranslations("cmp");
  const lang = (await getLocale()) as Lang;
  const code = await ensureInboxCode(business.id);
  const address = forwardAddress(code);
  const [counts, senders, mails, skipped] = await Promise.all([
    inboxCounts(business.id),
    db.query.businessEmails.findMany({ where: eq(T.businessEmails.businessId, business.id), orderBy: (x, { asc }) => [asc(x.createdAt)] }),
    db.query.inboundEmails.findMany({ where: and(eq(T.inboundEmails.businessId, business.id), inArray(T.inboundEmails.status, ["done", "new", "failed"])),
      orderBy: (x) => [desc(x.receivedAt)], limit: 60 }),
    db.query.inboundEmails.findMany({ where: and(eq(T.inboundEmails.businessId, business.id), eq(T.inboundEmails.status, "skipped")),
      orderBy: (x) => [desc(x.receivedAt)], limit: 30, columns: { id: true, fromAddr: true, fromName: true, subject: true, receivedAt: true } }),
  ]);
  const connected = inboxReady();
  const needSenders = !plusOn() && !senders.length;

  const urgentCount = mails.filter((m) => m.summary?.urgency === "act_now" || m.status === "failed").length;

  return (
    <>
      <PageTitle title={t("inbox_title")} sub={t("inbox_sub")} badge={t("tab_inbox")} icon={<Inbox className="size-3.5 text-blue" />} right={<CmpTabs active="inbox" labels={{ dates: t("tab_dates"), inbox: t("tab_inbox") }} inboxBadge={counts.urgent} />} />

      <dl className="mb-6 grid grid-cols-3 gap-3">
        <div className={`rounded-2xl p-4 ring-1 ${urgentCount ? "bg-risk-soft/60 ring-risk/30" : "bg-card ring-line"}`}>
          <dt className="text-[0.82rem] font-medium text-ink-2">{t("urg_act_now")}</dt>
          <dd className={`amount mt-1 text-[1.6rem] ${urgentCount ? "text-risk" : "text-ink"}`}>{urgentCount}</dd>
        </div>
        <div className="rounded-2xl bg-card p-4 ring-1 ring-line">
          <dt className="text-[0.82rem] font-medium text-ink-2">{t("mails")}</dt>
          <dd className="amount mt-1 text-[1.6rem] text-safe">{mails.length}</dd>
        </div>
        <div className="rounded-2xl bg-card p-4 ring-1 ring-line">
          <dt className="text-[0.82rem] font-medium text-ink-2">{t("st_skipped")}</dt>
          <dd className="amount mt-1 text-[1.6rem] text-ink-3">{counts.skipped}</dd>
        </div>
      </dl>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="min-w-0 space-y-5 lg:col-span-3">
          <Panel title={t("mails")} action={connected ? <CheckMailButton /> : undefined}>
            {mails.length ? (
              <ul className="divide-y divide-line">
                {mails.map((m) => {
                  const s = m.summary;
                  const tone = m.status === "failed" ? "risk" : m.status === "new" ? "amber" : s?.urgency === "act_now" ? "risk" : s?.urgency === "soon" ? "amber" : "ink";
                  return (
                    <li key={m.id}>
                      <Link href={`/app/compliance/inbox/${m.id}`} className="group flex min-h-[4.5rem] items-center gap-3.5 px-5 py-3 transition-colors duration-150 hover:bg-ground">
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ground text-ink-2"><Mail className="size-[18px]" strokeWidth={1.75} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{s?.title ?? m.subject ?? t("no_subject")}</span>
                          <span className="mt-0.5 flex items-center gap-1.5 truncate text-[0.86rem] text-ink-3">
                            {m.attachments.length > 0 && <Paperclip className="size-3.5 shrink-0" />}
                            <span className="truncate">{m.fromName || m.fromAddr || t("by_hand")} · {dateTime(m.receivedAt, lang)}</span>
                          </span>
                        </span>
                        <span className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                          <Chip tone={tone}>{m.status === "failed" ? t("st_failed") : m.status === "new" ? t("st_new") : t(`urg_${s?.urgency ?? "info"}`)}</Chip>
                          {m.dueDate && <span className="text-[0.8rem] text-ink-3">{t("by_date", { date: longDate(m.dueDate, lang) })}</span>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="px-5 py-10 text-center">
                <Inbox className="mx-auto size-8 text-ink-3" strokeWidth={1.5} />
                <p className="mx-auto mt-3 max-w-md text-ink-2">{t("inbox_empty")}</p>
              </div>
            )}
          </Panel>

          {skipped.length > 0 && (
            <Panel>
              <details className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 hover:bg-ground [&::-webkit-details-marker]:hidden">
                  <span><span className="block font-medium">{t("skipped_n", { count: counts.skipped })}</span><span className="block text-[0.86rem] text-ink-3">{t("skipped_d")}</span></span>
                  <ArrowRight className="size-4 shrink-0 text-ink-3 transition-transform duration-150 group-open:rotate-90" />
                </summary>
                <ul className="divide-y divide-line border-t border-line">
                  {skipped.map((m) => (
                    <li key={m.id} className="px-5 py-2.5 text-[0.9rem]">
                      <span className="block truncate text-ink-2">{m.subject || t("no_subject")}</span>
                      <span className="block truncate text-[0.82rem] text-ink-3">{m.fromName || m.fromAddr || t("by_hand")} · {dateTime(m.receivedAt, lang)}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </Panel>
          )}

          <Panel>
            <details className="group" open={!mails.length && !connected}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 hover:bg-ground [&::-webkit-details-marker]:hidden">
                <span><span className="block font-medium">{t("add_title")}</span><span className="block text-[0.86rem] text-ink-3">{t("add_d")}</span></span>
                <ArrowRight className="size-4 shrink-0 text-ink-3 transition-transform duration-150 group-open:rotate-90" />
              </summary>
              <div className="border-t border-line p-5"><AddMailForm /></div>
            </details>
          </Panel>
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-2">
          <section className="overflow-hidden rounded-[20px] bg-band p-5 text-band-ink">
            <div className="flex items-center gap-2 text-[0.92rem] text-band-ink/70"><Inbox className="size-4 text-mark" />{t("forward_to")}</div>
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-band-2 p-2 pl-4">
              <span className="mono min-w-0 flex-1 truncate text-[1.02rem] text-mark">{address}</span>
              <CopyText text={address} label={t("copy")} />
            </div>
            <p className="mt-3 text-[0.9rem] leading-relaxed text-band-ink/75">{plusOn() ? t("forward_own") : t("forward_shared")}</p>
            {!connected && <p className="mt-3 rounded-xl bg-band-2 px-3 py-2 text-[0.86rem] text-band-ink/80">{t("mailbox_pending")}</p>}
          </section>

          <Panel title={t("senders")}>
            <div className="space-y-3 px-5 py-4">
              <p className={`text-[0.92rem] ${needSenders ? "font-medium text-amber" : "text-ink-2"}`}>{needSenders ? t("senders_need") : t("senders_d")}</p>
              {senders.length > 0 && (
                <ul className="divide-y divide-line rounded-2xl ring-1 ring-line">
                  {senders.map((s) => <li key={s.email} className="flex items-center gap-2 py-1 pl-4 pr-1"><span className="mono min-w-0 flex-1 truncate text-[0.92rem]">{s.email}</span><RemoveButton id={s.email} kind="email" label={t("remove")} /></li>)}
                </ul>
              )}
              <SenderForm />
            </div>
          </Panel>

          <Panel title={t("how_title")}>
            <ol className="space-y-3 px-5 py-4 text-[0.93rem] text-ink-2">
              {(["how_1", "how_2", "how_3"] as const).map((k, i) => (
                <li key={k} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-mark text-[0.8rem] font-semibold text-ink">{i + 1}</span><span>{t(k, { address })}</span></li>
              ))}
            </ol>
            <div className="divide-y divide-line border-t border-line">
              {(["gmail", "outlook", "zoho"] as const).map((p) => (
                <details key={p} className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 py-2.5 text-[0.95rem] font-medium hover:bg-ground [&::-webkit-details-marker]:hidden">
                    {t(`how_${p}`)}<ArrowRight className="size-4 shrink-0 text-ink-3 transition-transform duration-150 group-open:rotate-90" />
                  </summary>
                  <p className="px-5 pb-4 text-[0.9rem] leading-relaxed text-ink-2">{t(`how_${p}_d`, { address })}</p>
                </details>
              ))}
            </div>
          </Panel>
          <p className="px-1 text-[0.82rem] leading-relaxed text-ink-3">{t("privacy", { address: env.INBOX_ADDRESS })}</p>
        </div>
      </div>
    </>
  );
}
