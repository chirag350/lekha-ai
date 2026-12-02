import { notFound } from "next/navigation";
import { and, desc, eq, inArray } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { CheckCircle2 } from "lucide-react";
import { db, t as T } from "@/db";
import type { Lang } from "@/db/schema";
import { requireOperator } from "@/lib/guard";
import { currentVisit } from "@/lib/assist";
import { formatINR } from "@/gst/money";
import { tr, monthName, dmy } from "@/engine/i18n";
import { buildReturn, defaultPeriodFor } from "@/engine/flows/returns";
import { endVisitAction } from "../actions";
import { SetPin, Consent, Desk } from "../ui";
import en from "@/i18n/messages/web.en.json";
import hi from "@/i18n/messages/web.hi.json";
import kn from "@/i18n/messages/web.kn.json";

const CONSENT: Record<Lang, string> = { en: en.janai.consent_text, hi: hi.janai.consent_text, kn: kn.janai.consent_text };
const TEXT_FIELDS = ["invoiceNo", "invoiceDate", "partyGstin", "partyName", "total", "rate"];

/** One owner's assisted desk. Their data is shown only after they enter their PIN (the visit pass). */
export default async function Owner({ params }: { params: Promise<{ id: string }> }) {
  const op = await requireOperator();
  const { id } = await params;
  const t = await getTranslations("janai");
  const lang = (await getLocale()) as Lang;
  const biz = await db.query.businesses.findFirst({ where: eq(T.businesses.id, id) });
  const owner = biz?.ownerId ? await db.query.users.findFirst({ where: eq(T.users.id, biz.ownerId) }) : null;
  if (!biz || !owner) notFound();
  const visit = biz.assistedPinHash && biz.assistedConsentAt ? await currentVisit(op.id, biz.id) : null;
  const steps = [
    { k: "step_pin", done: !!biz.assistedPinHash }, { k: "step_consent", done: !!biz.assistedConsentAt }, { k: "step_visit", done: !!visit },
  ];

  let desk: Parameters<typeof Desk>[0] | null = null;
  if (biz.assistedPinHash && biz.assistedConsentAt) {
    if (!visit) desk = { businessId: biz.id, active: false, bills: [], reminders: [], ret: null };
    else {
      const R = (p: number) => formatINR(p, lang);
      const open = await db.query.bills.findMany({ where: and(eq(T.bills.businessId, biz.id), inArray(T.bills.status, ["needs_info", "needs_confirm"])), orderBy: desc(T.bills.createdAt), limit: 10 });
      const rems = await db.select({ r: T.supplierReminders, party: T.bills.partyName }).from(T.supplierReminders).innerJoin(T.bills, eq(T.bills.id, T.supplierReminders.billId))
        .where(and(eq(T.supplierReminders.businessId, biz.id), eq(T.supplierReminders.status, "draft"))).orderBy(desc(T.supplierReminders.createdAt)).limit(5);
      const period = defaultPeriodFor(biz);
      const r = await buildReturn(biz.id, period);
      const g = (r?.data as { gstr3b?: { cashTotal: number } } | undefined)?.gstr3b;
      desk = {
        businessId: biz.id, active: true,
        bills: open.map((b) => {
          const f = b.missing.find((m) => TEXT_FIELDS.includes(m)) ?? null;
          return { id: b.id, status: b.status, party: b.partyName ?? "—", no: b.invoiceNo ?? "—", date: dmy(b.invoiceDate), total: R(b.totalPaise),
            field: f, fieldLabel: f ? tr(lang, `field_${f}` as Parameters<typeof tr>[1]) : "",
            issues: b.issues.map((i) => tr(lang, `issue_${i.code}` as Parameters<typeof tr>[1], Object.fromEntries(Object.entries(i.params ?? {}).map(([k, v]) => [k, typeof v === "number" && k !== "rate" ? R(v) : String(v)])))) };
        }),
        reminders: rems.map(({ r: x, party }) => ({ id: x.id, supplier: party ?? "—", text: x.text })),
        ret: r ? { period, month: monthName(period, lang), status: r.status, cash: R(g?.cashTotal ?? 0), simRef: r.simRef } : null,
      };
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[0.9rem] text-ink-3">{t("for_owner")}</p>
        <h1 className="headline text-[1.7rem] leading-tight">{biz.name.replace(/^Demo: /, "")}</h1>
        <p className="text-[0.9rem] text-ink-3">{biz.gstin ?? "—"}{owner.phone ? ` · •••• ${owner.phone.slice(-4)}` : ""}</p>
      </div>
      <ol className="grid grid-cols-3 gap-2 text-[0.82rem]">
        {steps.map((s, i) => (
          <li key={s.k} className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 ring-1 ${s.done ? "bg-leaf/10 text-leaf ring-leaf/30" : "bg-sheet text-ink-2 ring-line"}`}>
            {s.done ? <CheckCircle2 className="size-4 shrink-0" /> : <span className="grid size-4 shrink-0 place-items-center rounded-full bg-ink/10 text-[0.7rem]">{i + 1}</span>}{t(s.k)}
          </li>
        ))}
      </ol>
      {!biz.assistedPinHash ? <SetPin businessId={biz.id} />
        : !biz.assistedConsentAt ? <Consent businessId={biz.id} text={CONSENT[owner.lang]} lang={owner.lang} />
        : desk && <Desk {...desk} />}
      {visit && <form action={endVisitAction}><button className="w-full rounded-full py-3 font-medium text-ink-2 ring-1 ring-line">{t("end_visit")}</button></form>}
    </div>
  );
}
