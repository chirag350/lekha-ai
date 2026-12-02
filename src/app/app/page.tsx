import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, CheckCircle2, FileSpreadsheet, Receipt, Scale, Truck } from "lucide-react";
import { requireOwner } from "@/lib/guard";
import { homeData } from "@/lib/queries";
import { formatINR } from "@/gst/money";
import { monthName } from "@/engine/i18n";
import type { Lang } from "@/db/schema";
import { Panel } from "@/components/app/ui";
import { Chip } from "@/components/brand";
import { DropZone } from "@/components/app/DropZone";
import { BillList } from "@/components/app/BillList";

export default async function Home() {
  const { business } = await requireOwner();
  const t = await getTranslations("app");
  const lang = (await getLocale()) as Lang;
  const d = await homeData(business.id);
  const g3 = (d.ret?.data as { gstr3b?: { cashTotal: number } } | undefined)?.gstr3b;
  const month = monthName(d.retPeriod, lang);
  const figs = [
    { label: t("safe"), v: d.credit.safe, cls: "text-safe" },
    { label: t("risk"), v: d.credit.risk, cls: "text-risk" },
    { label: t("unchecked"), v: d.credit.unchecked, cls: "text-ink-2" },
    { label: t("cash"), v: g3?.cashTotal ?? 0, cls: "text-ink" },
  ];
  const todo = [
    ...(d.ret?.status === "draft" ? [{ href: `/app/return/${d.retPeriod}`, Icon: FileSpreadsheet, text: t("return_title", { month }), tag: t("approve"), dot: "bg-blue", tone: "blue" as const }] : []),
    ...d.toConfirm.map((r) => ({ href: `/app/bills/${r.b.id}`, Icon: Receipt, text: `${r.b.partyName ?? "—"} · ${r.b.invoiceNo ?? ""}`, tag: t(`st_${r.b.status}`), dot: "bg-amber-bright", tone: "amber" as const })),
    ...d.toDecide.map((r) => ({ href: `/app/bills/${r.b.id}`, Icon: Scale, text: `${r.b.partyName ?? "—"} · ${r.b.invoiceNo ?? ""}`, tag: `${t("rec")}: ${t(`rec_${r.dec!.recommendation}`)}`, dot: r.dec!.recommendation === "reject" ? "bg-risk" : "bg-amber-bright", tone: r.dec!.recommendation === "reject" ? "risk" as const : "amber" as const })),
    ...d.eways.map((e) => ({ href: "/app/trucks", Icon: Truck, text: t("trucks_title"), tag: t(e.status === "ready" ? "eway_ready" : e.status === "draft" ? "eway_draft" : "eway_waiting"), dot: "bg-amber-bright", tone: "amber" as const })),
  ];
  return (
    <>
      {/* The month's standee: where your money stands, read off in rupees. */}
      <section className="overflow-hidden rounded-2xl bg-card shadow-[var(--shadow-sm)] ring-1 ring-line">
        <div className="band flex flex-wrap items-end justify-between gap-x-4 gap-y-1 px-5 py-4 sm:px-6">
          <div>
            <div className="text-[0.85rem] text-band-ink/70">{t("this_month")}</div>
            <h1 className="headline text-[1.75rem] sm:text-[2rem]">{month}</h1>
          </div>
          <div className="text-[0.95rem] text-band-ink/80">{business.name.replace(/^Demo: /, "")}</div>
        </div>
        <dl className="grid grid-cols-2 md:grid-cols-4">
          {figs.map((f, i) => (
            <div key={f.label} className={`px-5 py-5 sm:px-6 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}>
              <dt className="text-[0.9rem] text-ink-2">{f.label}</dt>
              <dd className={`amount mt-2 text-[clamp(1.5rem,3vw,2.1rem)] ${f.cls}`}>{formatINR(f.v, lang)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Panel title={t("todo")} className="lg:col-span-3">
          {todo.length ? (
            <ul className="divide-y divide-line">
              {todo.slice(0, 8).map((x, i) => (
                <li key={i}>
                  <Link href={x.href} className="flex min-h-14 items-center gap-3 px-5 py-3 transition-colors duration-150 hover:bg-ground">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ground text-ink-2"><x.Icon className="size-[18px]" strokeWidth={1.75} /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate">{x.text}</span><span className="mt-0.5 flex items-center gap-1.5 text-[0.82rem] text-ink-2 sm:hidden"><span className={`size-1.5 shrink-0 rounded-full ${x.dot}`} />{x.tag}</span></span>
                    <span className="hidden max-w-[45%] truncate sm:inline-flex"><Chip tone={x.tone}>{x.tag}</Chip></span>
                    <ArrowRight className="size-4 shrink-0 text-ink-3" strokeWidth={1.5} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="flex items-center gap-2 px-5 py-8 text-ink-2"><CheckCircle2 className="size-[18px] text-safe" strokeWidth={1.5} />{t("todo_none")}</p>}
        </Panel>
        <div className="lg:col-span-2"><DropZone /></div>
      </div>

      <Panel title={t("recent")} className="mt-6" action={<Link href="/app/bills" className="draw text-[0.95rem] font-medium text-blue">{t("see_all")}</Link>}>
        <BillList rows={d.recent} />
      </Panel>
    </>
  );
}
