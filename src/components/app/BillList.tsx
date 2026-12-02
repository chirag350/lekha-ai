import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, ChevronRight, HelpCircle } from "lucide-react";
import { formatINR } from "@/gst/money";
import type { BillRow } from "@/lib/queries";
import { FilingStamp } from "./ui";
import type { Lang } from "@/db/schema";

export const dmy = (d: string | null) => (d ? `${d.slice(8, 10)}-${d.slice(5, 7)}-${d.slice(0, 4)}` : "—");

export async function BillList({ rows }: { rows: BillRow[] }) {
  const t = await getTranslations("app");
  const lang = (await getLocale()) as Lang;
  if (!rows.length) return <p className="px-5 py-10 text-center text-ink-2">{t("empty_bills")}</p>;
  return (
    <ul className="divide-y divide-line">
      {rows.map(({ b, check }) => {
        const problems = b.issues.length;
        const pending = b.status !== "confirmed";
        return (
          <li key={b.id}>
            <Link href={`/app/bills/${b.id}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 px-5 py-3 transition-colors duration-150 hover:bg-paper-2/60">
              <span className="grid size-8 place-items-center rounded-lg bg-paper-2 text-ink-3" title={b.kind ? t(`kind_${b.kind}`) : undefined}>
                {b.kind === "sale" ? <ArrowUpRight className="size-[18px]" strokeWidth={1.5} /> : b.kind === "purchase" ? <ArrowDownLeft className="size-[18px]" strokeWidth={1.5} /> : <HelpCircle className="size-[18px]" strokeWidth={1.5} />}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{b.partyName ?? "—"}</span>
                <span className="flex flex-wrap items-center gap-x-3 text-[0.875rem] text-ink-3">
                  <span>{b.kind ? t(`kind_${b.kind}`) : "—"}</span><span className="tnum">{b.invoiceNo ?? "—"}</span><span className="tnum">{dmy(b.invoiceDate)}</span>
                  {problems > 0 && <span className="inline-flex items-center gap-1 text-risk"><AlertTriangle className="size-3.5" strokeWidth={1.5} />{problems}</span>}
                </span>
              </span>
              <span className="flex items-center gap-3">
                <span className="hidden sm:inline">{pending ? <span className="inline-flex items-center gap-2 text-[0.875rem] text-ink-2"><span className="size-2 rounded-full bg-turmeric" />{t(`st_${b.status}`)}</span>
                  : check ? <FilingStamp status={check.status} label={t(`status_${check.status}`)} /> : null}</span>
                <span className="tnum w-24 text-right font-medium">{formatINR(b.totalPaise, lang)}</span>
                <ChevronRight className="size-4 text-ink-3" strokeWidth={1.5} />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
