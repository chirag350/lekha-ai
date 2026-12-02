import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, CheckCircle2, FileSpreadsheet, Receipt, Scale, Truck } from "lucide-react";
import { requireOwner } from "@/lib/guard";
import { homeData } from "@/lib/queries";
import { formatINR } from "@/gst/money";
import { monthName } from "@/engine/i18n";
import type { Lang } from "@/db/schema";
import { Panel } from "@/components/app/ui";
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
    { label: t("safe"), v: d.credit.safe, cls: "text-leaf" },
    { label: t("risk"), v: d.credit.risk, cls: "text-risk" },
    { label: t("unchecked"), v: d.credit.unchecked, cls: "text-ink-2" },
    { label: t("cash"), v: g3?.cashTotal ?? 0, cls: "text-ink" },
  ];
  const todo = [
    ...(d.ret?.status === "draft" ? [{ href: `/app/return/${d.retPeriod}`, Icon: FileSpreadsheet, text: t("return_title", { month }), tag: t("approve"), dot: "bg-cloth" }] : []),
    ...d.toConfirm.map((r) => ({ href: `/app/bills/${r.b.id}`, Icon: Receipt, text: `${r.b.partyName ?? "—"} · ${r.b.invoiceNo ?? ""}`, tag: t(`st_${r.b.status}`), dot: "bg-turmeric" })),
    ...d.toDecide.map((r) => ({ href: `/app/bills/${r.b.id}`, Icon: Scale, text: `${r.b.partyName ?? "—"} · ${r.b.invoiceNo ?? ""}`, tag: `${t("rec")}: ${t(`rec_${r.dec!.recommendation}`)}`, dot: r.dec!.recommendation === "reject" ? "bg-risk" : "bg-turmeric" })),
    ...d.eways.map((e) => ({ href: "/app/trucks", Icon: Truck, text: t("trucks_title"), tag: t(e.status === "ready" ? "eway_ready" : e.status === "draft" ? "eway_draft" : "eway_waiting"), dot: "bg-turmeric" })),
  ];
  return (
    <>
      <h1 className="headline text-[clamp(1.9rem,4vw,2.5rem)]">{month}</h1>
      <p className="mt-1 text-ink-2">{business.name.replace(/^Demo: /, "")}</p>

      {/* One ledger line for the month: where your money stands. */}
      <dl className="mt-7 grid grid-cols-2 overflow-hidden rounded-[var(--radius)] bg-sheet ring-1 ring-line md:grid-cols-4">
        {figs.map((f, i) => (
          <div key={f.label} className={`px-5 py-5 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""} ${i === 3 ? "bg-paper-2/60" : ""}`}>
            <dt className="text-[0.9rem] text-ink-3">{f.label}</dt>
            <dd className={`headline tnum mt-1 text-[clamp(1.5rem,3vw,2rem)] ${f.cls}`}>{formatINR(f.v, lang)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Panel title={t("todo")} className="lg:col-span-3">
          {todo.length ? (
            <ul className="divide-y divide-line">
              {todo.slice(0, 8).map((x, i) => (
                <li key={i}>
                  <Link href={x.href} className="flex items-center gap-3 px-5 py-3 transition-colors duration-150 hover:bg-paper-2/60">
                    <x.Icon className="size-[18px] shrink-0 text-ink-3" strokeWidth={1.5} />
                    <span className="min-w-0 flex-1 truncate">{x.text}</span>
                    <span className="inline-flex max-w-[45%] items-center gap-2 truncate text-[0.875rem] text-ink-2"><span className={`size-2 shrink-0 rounded-full ${x.dot}`} />{x.tag}</span>
                    <ArrowRight className="size-4 shrink-0 text-ink-3" strokeWidth={1.5} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="flex items-center gap-2 px-5 py-8 text-ink-2"><CheckCircle2 className="size-[18px] text-leaf" strokeWidth={1.5} />{t("todo_none")}</p>}
        </Panel>
        <div className="lg:col-span-2"><DropZone /></div>
      </div>

      <Panel title={t("recent")} className="mt-6" action={<Link href="/app/bills" className="text-[0.95rem] text-royal hover:underline">{t("see_all")}</Link>}>
        <BillList rows={d.recent} />
      </Panel>
    </>
  );
}
