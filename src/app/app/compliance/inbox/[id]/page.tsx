import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft, Download, Paperclip } from "lucide-react";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireOwner } from "@/lib/guard";
import { formatINR } from "@/gst/money";
import { daysBetween, todayIST } from "@/gst/period";
import { dateTime } from "@/engine/i18n";
import { LIB, MAIL } from "@/compliance/library";
import { Panel } from "@/components/app/ui";
import { Chip } from "@/components/brand";
import { longDate } from "@/components/app/compliance-ui";
import { AskAbout, MailActions, TaskButtons } from "@/components/app/ComplianceClient";

export const maxDuration = 60;

export default async function MailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { business } = await requireOwner();
  const t = await getTranslations("cmp");
  const tl = await getTranslations("cmp_lib");
  const lang = (await getLocale()) as Lang;
  const m = await db.query.inboundEmails.findFirst({ where: and(eq(T.inboundEmails.id, id), eq(T.inboundEmails.businessId, business.id)) });
  if (!m) notFound();
  const task = m.taskId ? await db.query.complianceTasks.findFirst({ where: eq(T.complianceTasks.id, m.taskId) }) : null;
  const s = m.summary;
  const today = todayIST();
  const billIndex = m.attachments.findIndex((a) => a.path && /^(application\/pdf|image\/)/.test(a.mime));
  const offerBill = billIndex >= 0 && (s?.supplierBill || s?.category === "gst");
  const taskTitle = task ? (task.code === MAIL ? task.title ?? "—" : LIB.has(task.code) ? tl(`${task.code}.t`) : task.code) : null;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/app/compliance/inbox" className="inline-flex min-h-10 items-center gap-1.5 text-[0.95rem] font-medium text-ink-2 hover:text-ink"><ArrowLeft className="size-4" />{t("tab_inbox")}</Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {s && <Chip tone={s.urgency === "act_now" ? "risk" : s.urgency === "soon" ? "amber" : "ink"}>{t(`urg_${s.urgency}`)}</Chip>}
        {s && <Chip tone="blue">{t(`cat_${s.category}`)}</Chip>}
        {m.status === "skipped" && <Chip tone="ink">{t("st_skipped")}</Chip>}
        {m.status === "new" && <Chip tone="amber">{t("st_new")}</Chip>}
        {m.status === "failed" && <Chip tone="risk">{t("st_failed")}</Chip>}
      </div>
      <h1 className="mt-3 text-[1.75rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[2.1rem]">{s?.title ?? m.subject ?? t("no_subject")}</h1>

      {s ? (
        <Panel className="mt-6">
          <div className="space-y-4 p-5 sm:p-6">
            <p className="whitespace-pre-line text-[1.05rem] leading-relaxed">{s.what}</p>
            {s.steps.length > 0 && (
              <div>
                <h2 className="mb-2 font-semibold">{t("what_to_do")}</h2>
                <ol className="space-y-2">{s.steps.map((x, i) => <li key={i} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-mark text-[0.8rem] font-semibold text-ink">{i + 1}</span><span>{x}</span></li>)}</ol>
              </div>
            )}
          </div>
          {(m.dueDate || m.amountPaise != null || m.refNo) && (
            <dl className="grid grid-cols-2 gap-4 border-t border-line px-5 py-4 sm:grid-cols-3 sm:px-6">
              {m.dueDate && <div><dt className="text-[0.82rem] text-ink-3">{t("last_date")}</dt><dd className={`font-semibold ${m.dueDate < today ? "text-risk" : daysBetween(today, m.dueDate) <= 7 ? "text-amber" : ""}`}>{longDate(m.dueDate, lang)}</dd></div>}
              {m.amountPaise != null && <div><dt className="text-[0.82rem] text-ink-3">{t("amount")}</dt><dd className="amount text-[1.25rem]">{formatINR(m.amountPaise, lang)}</dd></div>}
              {m.refNo && <div><dt className="text-[0.82rem] text-ink-3">{t("reference")}</dt><dd className="mono break-all font-medium">{m.refNo}</dd></div>}
            </dl>
          )}
          {task && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-ground/60 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="text-[0.82rem] text-ink-3">{task.status === "done" && task.doneVia === "mail" ? t("task_closed_by_mail") : t("task_linked")}</div>
                <Link href="/app/compliance" className="font-medium hover:underline">{taskTitle}</Link> <span className="text-[0.88rem] text-ink-3">· {longDate(task.dueDate, lang)}</span>
              </div>
              <TaskButtons id={task.id} status={task.status} canSkip={false} />
            </div>
          )}
        </Panel>
      ) : (
        <Panel className="mt-6"><p className="p-5 text-ink-2">{m.status === "skipped" ? t("skipped_one") : m.status === "failed" ? t("failed_one") : t("waiting_one")}</p></Panel>
      )}

      <Panel className="mt-5" title={t("the_mail")}>
        <dl className="grid gap-3 px-5 py-4 text-[0.93rem] sm:grid-cols-[8rem_1fr]">
          <dt className="text-ink-3">{t("from")}</dt><dd className="min-w-0 break-words">{m.fromName ? `${m.fromName} · ` : ""}<span className="mono">{m.fromAddr ?? t("by_hand")}</span></dd>
          <dt className="text-ink-3">{t("subject")}</dt><dd className="min-w-0 break-words">{m.subject || "—"}</dd>
          <dt className="text-ink-3">{t("received")}</dt><dd>{dateTime(m.receivedAt, lang)}</dd>
        </dl>
        {m.attachments.length > 0 && (
          <ul className="divide-y divide-line border-t border-line">
            {m.attachments.map((a, i) => (
              <li key={i} className="flex items-center gap-3 px-5 py-2.5 text-[0.92rem]">
                <Paperclip className="size-4 shrink-0 text-ink-3" />
                <span className="min-w-0 flex-1 truncate">{a.name}</span>
                {a.path ? <a href={`/api/files/${a.path.split("/").map(encodeURIComponent).join("/")}`} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 font-medium ring-1 ring-line-strong hover:ring-ink-3"><Download className="size-3.5" />{t("open_file")}</a>
                  : <span className="text-[0.82rem] text-ink-3">{t("not_kept")}</span>}
              </li>
            ))}
          </ul>
        )}
        {m.bodyText && (
          <details className="group border-t border-line">
            <summary className="flex min-h-12 cursor-pointer list-none items-center px-5 text-[0.95rem] font-medium text-ink-2 hover:bg-ground [&::-webkit-details-marker]:hidden">{t("show_text")}</summary>
            <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap break-words px-5 pb-5 font-sans text-[0.9rem] leading-relaxed text-ink-2">{m.bodyText}</pre>
          </details>
        )}
      </Panel>

      <div className="mt-5 flex flex-wrap gap-2">
        {s && <AskAbout text={t("ask_mail", { title: s.title })} label={t("ask_lekha")} />}
        <MailActions id={m.id} billIndex={offerBill ? billIndex : null} failed={m.status === "failed"} />
      </div>
      {m.error && m.status === "failed" && <p className="mt-3 text-[0.82rem] text-ink-3">{t("failed_why")}</p>}
    </div>
  );
}
