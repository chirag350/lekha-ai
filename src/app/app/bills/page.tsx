import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Receipt, Search } from "lucide-react";
import { requireOwner } from "@/lib/guard";
import { billsFor } from "@/lib/queries";
import { searchBills } from "@/lib/billsearch";
import { BillList } from "@/components/app/BillList";
import { Panel, PageTitle } from "@/components/app/ui";
import { DropZone } from "@/components/app/DropZone";

export default async function Bills({ searchParams }: { searchParams: Promise<{ f?: string; q?: string }> }) {
  const { business } = await requireOwner();
  const t = await getTranslations("app");
  const { f = "all", q = "" } = await searchParams;
  const allRows = await billsFor(business.id);
  const pCount = allRows.filter((r) => r.b.kind === "purchase").length;
  const sCount = allRows.filter((r) => r.b.kind === "sale").length;
  const issueCount = allRows.filter((r) => r.b.issues.length || r.b.status !== "confirmed").length;
  let rows = allRows;
  if (f === "purchase" || f === "sale") rows = rows.filter((r) => r.b.kind === f);
  if (f === "problems") rows = rows.filter((r) => r.b.issues.length || r.b.status !== "confirmed");
  const needle = q.trim();
  if (needle) {
    // Semantic search first ("cement from Ravi", "last month's diesel"), plain text match as a backup.
    const hits = await searchBills(business.id, needle, 50);
    const order = new Map(hits.map((h, i) => [h.id, i]));
    const text = needle.toLowerCase();
    rows = rows.filter((r) => order.has(r.b.id) || `${r.b.partyName} ${r.b.invoiceNo} ${r.b.partyGstin}`.toLowerCase().includes(text))
      .sort((a, b) => (order.get(a.b.id) ?? 999) - (order.get(b.b.id) ?? 999));
  }
  const filters = ["all", "purchase", "sale", "problems"] as const;
  return (
    <>
      <PageTitle title={t("bills")} sub={t("bills_help")} badge={t("bills")} icon={<Receipt className="size-3.5 text-ink" />} />
      <dl className="mb-5 grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-card px-4 py-3 ring-1 ring-line">
          <dt className="text-[0.8rem] text-ink-3">{t("filter_purchase")}</dt>
          <dd className="amount mt-0.5 text-[1.45rem] text-ink">{pCount}</dd>
        </div>
        <div className="rounded-2xl bg-blue-soft/45 px-4 py-3 ring-1 ring-blue/20">
          <dt className="text-[0.8rem] text-blue">{t("filter_sale")}</dt>
          <dd className="amount mt-0.5 text-[1.45rem] text-blue">{sCount}</dd>
        </div>
        <div className={`rounded-2xl px-4 py-3 ring-1 ${issueCount ? "bg-amber-soft/65 ring-[#e6c46a]" : "bg-card ring-line"}`}>
          <dt className="text-[0.8rem] text-amber">{t("filter_problems")}</dt>
          <dd className="amount mt-0.5 text-[1.45rem] text-amber">{issueCount}</dd>
        </div>
      </dl>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <nav className="flex gap-1 overflow-x-auto rounded-full bg-card p-1 ring-1 ring-line" aria-label={t("bills")}>
          {filters.map((k) => (
            <Link key={k} href={`/app/bills?f=${k}${q ? `&q=${encodeURIComponent(q)}` : ""}`} aria-current={f === k ? "page" : undefined}
              className={`inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-4 text-[0.92rem] font-medium transition-colors duration-150 ${f === k ? "bg-band text-band-ink" : "text-ink-2 hover:bg-ground hover:text-ink"}`}>{t(`filter_${k}`)}</Link>
          ))}
        </nav>
        <form className="relative flex-1 sm:max-w-sm">
          <input type="hidden" name="f" value={f} />
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
          <input name="q" defaultValue={q} placeholder={t("search")} aria-label={t("search")} className="h-12 w-full rounded-full bg-card pl-10 pr-4 ring-1 ring-line outline-none transition-shadow duration-150 focus:ring-2 focus:ring-ink" />
        </form>
      </div>
      <Panel><BillList rows={rows} /></Panel>
      <div className="mt-6"><DropZone /></div>
    </>
  );
}
