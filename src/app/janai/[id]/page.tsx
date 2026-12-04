import { notFound } from "next/navigation";
import { and, desc, eq, inArray } from "drizzle-orm";
import { getLocale, getTranslations } from "next-intl/server";
import { Check, KeyRound, LogOut } from "lucide-react";
import { JANAI_DEMO_PIN } from "@/db/demo-names";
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
const clean = (n: string) => n.replace(/^Demo: /, "");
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
  const demoPin = biz.isDemo ? JANAI_DEMO_PIN : undefined;
  const steps = [
    { k: "step_consent", d: "step_consent_d", done: !!biz.assistedConsentAt },
    { k: "step_visit", d: "step_visit_d", done: !!visit },
    { k: "step_help", d: "step_help_d", done: false },
  ];
  const current = steps.findIndex((x) => !x.done);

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
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:col-span-4">
        <div className="flex items-center gap-3 rounded-[24px] bg-card p-5 ring-1 ring-line">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mark text-[1.2rem] font-semibold" aria-hidden="true">{clean(biz.name).slice(0, 1)}</span>
          <div className="min-w-0">
            <p className="text-[0.82rem] text-ink-3">{t("for_owner")}</p>
            <h1 className="truncate text-[1.2rem] font-semibold leading-tight">{clean(biz.name)}</h1>
            <p className="mono truncate text-[0.8rem] text-ink-3">{biz.gstin ?? "—"}{owner.phone ? ` · •••• ${owner.phone.slice(-4)}` : ""}</p>
          </div>
        </div>
        <ol className="rounded-[24px] bg-card p-3 ring-1 ring-line" data-tour="steps">
          {steps.map((x, i) => {
            const now = i === current;
            return (
              <li key={x.k} className={`flex items-center gap-3 rounded-2xl px-3 py-3 ${now ? "bg-ground" : ""}`} aria-current={now ? "step" : undefined}>
                <span className={`grid size-8 shrink-0 place-items-center rounded-full text-[0.9rem] font-semibold ${x.done ? "bg-safe text-white" : now ? "bg-ink text-mark" : "bg-ground-2 text-ink-3"}`}>
                  {x.done ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className={`block font-medium ${x.done || now ? "" : "text-ink-3"}`}>{t(x.k)}</span>
                  <span className="block text-[0.85rem] text-ink-3">{t(x.d)}</span>
                </span>
              </li>
            );
          })}
        </ol>
        {demoPin && (
          <p className="flex items-center gap-2 rounded-2xl bg-mark-soft px-4 py-3 text-[0.95rem] font-medium ring-1 ring-[#f0dc8a]" data-tour="pin">
            <KeyRound className="size-4" strokeWidth={2} />{t("demo_pin", { pin: demoPin })}
          </p>
        )}
        {visit && (
          <form action={endVisitAction}>
            <button className="press inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-card font-medium text-ink-2 ring-1 ring-line-strong hover:text-ink hover:ring-ink-3"><LogOut className="size-4" />{t("end_visit")}</button>
          </form>
        )}
      </aside>

      <div className="min-w-0 space-y-4 lg:col-span-8" data-tour="current">
        {visit && (
          <p className="flex items-center gap-2.5 rounded-2xl bg-safe-soft px-4 py-3 font-medium text-safe">
            <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-safe opacity-50" /><span className="relative size-2.5 rounded-full bg-safe" /></span>
            {t("visit_open")}
          </p>
        )}
        {!biz.assistedPinHash ? <SetPin businessId={biz.id} />
          : !biz.assistedConsentAt ? <Consent businessId={biz.id} texts={CONSENT} ownerLang={owner.lang} startLang={biz.isDemo ? lang : owner.lang} demoPin={demoPin} />
          : desk && <Desk {...desk} demoPin={demoPin} />}
      </div>
    </div>
  );
}
