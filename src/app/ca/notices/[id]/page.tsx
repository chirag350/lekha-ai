import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireAccountant } from "@/lib/guard";
import { formatINR } from "@/gst/money";
import { noticeClock, NOTICE_RULES, type Explanation } from "@/gst/notices";
import { Panel } from "@/components/app/ui";
import { Chip, SimBadge } from "@/components/brand";
import { dmy } from "@/components/app/BillList";
import { SignOff } from "./SignOff";

export default async function NoticePage({ params }: { params: Promise<{ id: string }> }) {
  const acc = await requireAccountant();
  const { id } = await params;
  const t = await getTranslations("ca");
  const lang = (await getLocale()) as Lang;
  const n = await db.query.notices.findFirst({ where: eq(T.notices.id, id) });
  if (!n?.noticeType || !n.issuedOn) notFound();
  const link = await db.query.accountantLinks.findFirst({ where: and(eq(T.accountantLinks.accountantId, acc.id), eq(T.accountantLinks.businessId, n.businessId)) });
  if (!link) notFound();
  const biz = await db.query.businesses.findFirst({ where: eq(T.businesses.id, n.businessId) });
  const lines = n.explanations as (Explanation & { usedPaise?: number })[];
  const ids = lines.flatMap((l) => l.billIds);
  const bills = ids.length ? await db.query.bills.findMany({ where: inArray(T.bills.id, ids), columns: { id: true, invoiceNo: true, partyName: true } }) : [];
  const clock = noticeClock(n.noticeType, n.issuedOn, new Date());
  const rule = NOTICE_RULES[n.noticeType];
  const R = (p: number) => formatINR(p, lang);
  const draft = (n.reply as { draft?: string } | null)?.draft ?? "";
  return (
    <>
      <Link href="/ca/notices" className="mb-5 inline-flex items-center gap-1.5 font-medium text-ink-2 hover:text-ink"><ArrowLeft className="size-4" />{t("notices")}</Link>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-medium text-ink-2">{biz?.name.replace(/^Demo: /, "")}</p>
          <h1 className="headline text-[clamp(1.8rem,4vw,2.5rem)]">{n.noticeType} · {n.refNo ?? "—"}</h1>
          <p className="text-ink-2">{t(`mm_${n.noticeType.replace("-", "")}` as "mm_DRC01B")} · {rule.rule}</p>
        </div>
        <div className={`rounded-2xl px-5 py-3 text-right ring-1 ${clock.overdue || clock.daysLeft <= 2 ? "bg-risk/5 ring-risk/40" : "bg-card ring-line"}`}>
          <div className="text-[0.85rem] text-ink-3">{t("reply_by", { date: dmy(clock.dueOn) })}</div>
          <div className={`amount text-[2rem] ${clock.overdue || clock.daysLeft <= 2 ? "text-risk" : ""}`}>{clock.overdue ? t("overdue") : t("days_left", { days: clock.daysLeft })}</div>
        </div>
      </div>
      {rule.blocksGstr1 && n.status !== "replied" && (
        <p className="mb-6 flex gap-2 rounded-xl bg-amber-soft/50 px-4 py-3 text-[0.95rem]"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-risk" />{t("rule596", { rule: rule.blocksGstr1 })}</p>
      )}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 [&>*]:min-w-0">
        <div className="space-y-6 lg:col-span-3">
          <Panel title={t("reconciliation")}>
            <dl className="divide-y divide-line">
              <div className="flex justify-between px-5 py-3"><dt>{t("gap")}</dt><dd className="amount text-[1.3rem]">{R(n.gapPaise)}</dd></div>
              {lines.map((l, i) => (
                <div key={i} className="flex justify-between gap-4 px-5 py-3">
                  <dt><span className="font-medium">{t(`why_${l.kind}`)}</span>
                    <span className="block text-[0.85rem] text-ink-3">{l.billIds.map((b) => bills.find((x) => x.id === b)?.invoiceNo ?? "?").join(", ")}</span></dt>
                  <dd className="tnum text-safe">− {R(l.usedPaise ?? l.amountPaise)}</dd>
                </div>
              ))}
              {!lines.length && <div className="px-5 py-3 text-ink-3">{t("no_explanations")}</div>}
              <div className="flex justify-between bg-band px-5 py-4 text-band-ink"><dt className="font-medium">{t("drc03")}</dt><dd className="amount text-[1.6rem]">{R(n.drc03Paise)}</dd></div>
            </dl>
          </Panel>
          <Panel title={t("draft_reply", { form: rule.replyForm })}>
            <pre className="whitespace-pre-wrap px-5 py-4 font-sans text-[0.95rem] leading-relaxed">{draft}</pre>
          </Panel>
        </div>
        <div className="space-y-6 lg:col-span-2">
          <Panel>
            <div className="space-y-4 p-5">
              {n.status === "replied" ? (
                <>
                  <Chip tone="safe">{t("st_replied")}</Chip>
                  <p className="text-[0.9rem] text-ink-2">{t("sent_ref", { ref: n.simRef ?? "" })}</p>
                  <SimBadge />
                </>
              ) : (
                <>
                  <p className="text-[0.95rem] text-ink-2">{t("sign_hint")}</p>
                  <SignOff id={n.id} />
                  <SimBadge />
                </>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
