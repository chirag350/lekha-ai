import Link from "next/link";
import type { Lang } from "@/db/schema";

const LOC: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" };
const d = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** "15 Dec 2026" in the page language (Latin digits). */
export const longDate = (iso: string, lang: Lang) =>
  new Intl.DateTimeFormat(`${LOC[lang]}-u-nu-latn`, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d(iso));
export const monthYear = (iso: string, lang: Lang) =>
  new Intl.DateTimeFormat(`${LOC[lang]}-u-nu-latn`, { month: "long", year: "numeric", timeZone: "UTC" }).format(d(iso));

/** A small calendar leaf: day over month. Red when late, amber within a week. */
export function DateLeaf({ iso, lang, tone }: { iso: string; lang: Lang; tone: "late" | "soon" | "later" | "done" }) {
  const c = tone === "late" ? "bg-risk-soft text-risk" : tone === "soon" ? "bg-amber-soft text-amber" : tone === "done" ? "bg-safe-soft text-safe" : "bg-ground text-ink-2";
  const month = new Intl.DateTimeFormat(`${LOC[lang]}-u-nu-latn`, { month: "short", timeZone: "UTC" }).format(d(iso));
  return (
    <span className={`grid size-[3.25rem] shrink-0 place-items-center content-center rounded-2xl leading-none ${c}`} aria-hidden="true">
      <span className="tnum text-[1.25rem] font-semibold">{Number(iso.slice(8, 10))}</span>
      <span className="mt-1 max-w-[3rem] truncate text-[0.7rem] font-medium">{month}</span>
    </span>
  );
}

/** Dates | Inbox switch at the top of both compliance pages. */
export function CmpTabs({ active, labels, inboxBadge }: { active: "dates" | "inbox"; labels: { dates: string; inbox: string }; inboxBadge?: number }) {
  const tab = (key: "dates" | "inbox", href: string) => (
    <Link href={href} aria-current={active === key ? "page" : undefined}
      className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.95rem] font-medium transition-colors duration-150 ${active === key ? "bg-band text-band-ink" : "text-ink-2 hover:text-ink"}`}>
      {labels[key]}
      {key === "inbox" && !!inboxBadge && <span className={`tnum rounded-full px-1.5 text-[0.75rem] ${active === key ? "bg-mark text-ink" : "bg-amber-soft text-amber"}`}>{inboxBadge}</span>}
    </Link>
  );
  return <nav className="inline-flex rounded-full bg-card p-1 ring-1 ring-line">{tab("dates", "/app/compliance")}{tab("inbox", "/app/compliance/inbox")}</nav>;
}
