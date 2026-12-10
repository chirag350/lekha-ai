import Link from "next/link";
import { and, eq, inArray, desc } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { Truck } from "lucide-react";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireOwner } from "@/lib/guard";
import { env } from "@/lib/env";
import { formatINR } from "@/gst/money";
import { dateTime } from "@/engine/i18n";
import { Panel, PageTitle } from "@/components/app/ui";
import { Chip, SimBadge } from "@/components/brand";
import { expiryStage } from "@/gst/eway";
import { section129 } from "@/gst/penalty";
import { CopyLink } from "./CopyLink";
import { dmy } from "@/components/app/BillList";

export default async function Trucks() {
  const { business } = await requireOwner();
  const t = await getTranslations("app");
  const tt = await getTranslations("truck");
  const lang = (await getLocale()) as Lang;
  const rows = await db.select({ e: T.ewayBills, b: T.bills }).from(T.ewayBills).innerJoin(T.bills, eq(T.bills.id, T.ewayBills.billId))
    .where(eq(T.ewayBills.businessId, business.id)).orderBy(desc(T.ewayBills.createdAt));
  const tokens = rows.length ? await db.query.tokens.findMany({ where: and(eq(T.tokens.kind, "transporter"), inArray(T.tokens.refId, rows.map((r) => r.e.id))) }) : [];
  const label = { draft: "eway_draft", awaiting_vehicle: "eway_waiting", ready: "eway_ready", generated: "eway_generated", cancelled: "eway_draft",
    blocked: "eway_blocked_short", delivered: "eway_delivered" } as const;
  const now = new Date();
  const activeCount = rows.filter((r) => r.e.status === "generated" && (!r.e.validUntil || expiryStage(r.e.validUntil, now) !== "expired")).length;
  const blockedCount = rows.filter((r) => r.e.status === "blocked").length;
  const waitingCount = rows.filter((r) => r.e.status === "awaiting_vehicle" || r.e.status === "draft" || r.e.status === "ready").length;
  const deliveredCount = rows.filter((r) => r.e.status === "delivered").length;
  return (
    <>
      <PageTitle title={t("trucks_title")} sub={t("trucks_help")} badge={t("trucks")} icon={<Truck className="size-3.5 text-ink" />} right={rows.some((r) => r.e.simRef) ? <SimBadge /> : undefined} />
      {rows.length > 0 && (
        <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-blue-soft/60 px-4 py-3 ring-1 ring-blue/25"><dt className="text-[0.8rem] text-blue">{t("eway_generated")}</dt><dd className="amount mt-0.5 text-[1.45rem] text-blue">{activeCount}</dd></div>
          <div className={`rounded-2xl px-4 py-3 ring-1 ${waitingCount ? "bg-amber-soft/65 ring-[#e6c46a]" : "bg-card ring-line"}`}><dt className="text-[0.8rem] text-amber">{t("eway_waiting")}</dt><dd className="amount mt-0.5 text-[1.45rem] text-amber">{waitingCount}</dd></div>
          <div className={`rounded-2xl px-4 py-3 ring-1 ${blockedCount ? "bg-risk-soft/65 ring-risk/30" : "bg-card ring-line"}`}><dt className="text-[0.8rem] text-risk">{t("eway_blocked_short")}</dt><dd className="amount mt-0.5 text-[1.45rem] text-risk">{blockedCount}</dd></div>
          <div className="rounded-2xl bg-safe-soft/60 px-4 py-3 ring-1 ring-safe/25"><dt className="text-[0.8rem] text-safe">{t("eway_delivered")}</dt><dd className="amount mt-0.5 text-[1.45rem] text-safe">{deliveredCount}</dd></div>
        </dl>
      )}
      {!rows.length ? <Panel><p className="px-5 py-10 text-center text-ink-2">{t("trucks_empty")}</p></Panel> : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map(({ e, b }) => {
            const tok = tokens.find((x) => x.refId === e.id);
            const stage = e.status === "generated" && e.validUntil ? expiryStage(e.validUntil, now) : null;
            const live = e.status === "generated" && (!e.validUntil || stage !== "expired");
            const tax = b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise;
            const exp = section129({ taxPaise: tax, valuePaise: b.totalPaise });
            const ticketDark = e.status !== "delivered";
            return (
              <Panel key={e.id}>
                <div className={`flex items-start justify-between gap-3 border-b px-5 py-4 ${ticketDark ? "border-band-2 bg-band text-band-ink" : "border-dashed border-ink/20 bg-safe-soft/45"}`}>
                  <div><Link href={`/app/bills/${b.id}`} className={`mono font-semibold hover:underline ${ticketDark ? "text-mark" : "text-ink"}`}>{b.invoiceNo}</Link><div className={`text-[0.9rem] ${ticketDark ? "text-band-ink/75" : "text-ink-3"}`}>{b.partyName} · {dmy(b.invoiceDate)}</div></div>
                  <Chip tone={e.status === "blocked" ? "risk" : e.status === "generated" ? (live ? "blue" : "ink") : e.status === "ready" ? "blue" : e.status === "delivered" ? "safe" : "amber"}>{t(label[e.status])}</Chip>
                </div>
                <dl className="grid grid-cols-2 gap-4 px-5 py-4 text-[0.95rem]">
                  <div><dt className="text-[0.82rem] text-ink-3">{t("total")}</dt><dd className="tnum font-medium">{formatINR(b.totalPaise, lang)}</dd></div>
                  <div><dt className="text-[0.82rem] text-ink-3">{t("km")}</dt><dd className="font-medium">{e.distanceKm ?? "—"}</dd></div>
                  <div><dt className="text-[0.82rem] text-ink-3">{tt("vehicle")}</dt><dd className="mono font-medium tracking-wide">{e.vehicleNo ?? "—"}</dd></div>
                  {e.simRef && <div><dt className="text-[0.82rem] text-ink-3">{t("sim_ref")}</dt><dd className="font-medium">{e.simRef}</dd></div>}
                  {e.validUntil && <div className="col-span-2"><dt className="text-[0.82rem] text-ink-3">{t("valid_till")}</dt><dd className={`font-medium ${live ? "text-band" : "text-ink-3 line-through"}`}>{dateTime(e.validUntil, lang)}</dd></div>}
                  {e.status === "generated" && !e.validUntil && <div className="col-span-2 text-ink-2">{t("eway_no_partb")}</div>}
                </dl>
                {e.simRef && <div className="px-5 pb-3"><SimBadge /></div>}
                {e.status === "generated" && live && stage && stage !== "ok" && (
                  <div className="mx-5 mb-4 rounded-xl bg-risk/5 p-3 text-[0.92rem] ring-1 ring-risk/30">
                    <p className="font-medium text-risk">{t(`stage_${stage}`)}</p>
                    <p className="mt-1">{t("exp_forward")}: <b className="tnum">{formatINR(exp.ownerComesForward, lang)}</b> · {t("exp_absent")}: <b className="tnum">{formatINR(exp.ownerAbsent, lang)}</b></p>
                    <Link href={`/app/bills/${b.id}`} className="press mt-2 inline-flex rounded-full bg-band px-4 py-2 font-medium text-band-ink">{t("extend")}</Link>
                  </div>
                )}
                {e.status !== "generated" && e.status !== "blocked" && e.status !== "delivered" && (
                  <div className="flex flex-wrap gap-2 px-5 pb-5">
                    {tok && e.status === "awaiting_vehicle" && <CopyLink url={`${env.APP_URL}/t/${tok.token}`} label={t("copy_link")} done={t("copied")} />}
                    <Link href={`/app/bills/${b.id}`} className="press inline-flex items-center rounded-full bg-band px-4 py-2.5 text-[0.95rem] font-medium text-band-ink">{t(e.status === "ready" ? "create_eway" : "decide")}</Link>
                  </div>
                )}
              </Panel>
            );
          })}
        </div>
      )}
    </>
  );
}
