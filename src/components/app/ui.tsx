import Link from "next/link";
import { Stamp, type StampTone } from "@/components/brand";
import type { FilingStatus } from "@/db/schema";

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="headline text-[clamp(1.9rem,4vw,2.6rem)]">{title}</h1>{sub && <p className="mt-1 text-[1.02rem] text-ink-2">{sub}</p>}</div>
      {right}
    </div>
  );
}

export function Panel({ children, className = "", title, action }: { children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode }) {
  return (
    <section className={`min-w-0 rounded-[var(--radius)] bg-sheet ring-1 ring-line ${className}`}>
      {title && <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3"><h2 className="text-[1rem] font-medium">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

const FILING: Record<FilingStatus, StampTone> = { filed: "leaf", not_filed: "risk", not_checked: "ink" };
export function FilingStamp({ status, label }: { status: FilingStatus; label: string }) {
  return <Stamp tone={FILING[status]} tilt={status === "not_filed" ? -4 : -2} className="text-[0.68rem]">{label}</Stamp>;
}

export function ButtonLink({ href, children, tone = "ink" }: { href: string; children: React.ReactNode; tone?: "ink" | "ghost" | "cloth" }) {
  const cls = tone === "ink" ? "bg-ink text-paper" : tone === "cloth" ? "bg-cloth text-cloth-ink" : "bg-sheet ring-1 ring-line text-ink hover:ring-ink/30";
  return <Link href={href} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.95rem] font-medium ${cls}`}>{children}</Link>;
}

export const btn = {
  ink: "inline-flex items-center justify-center gap-2 rounded-full bg-ink px-4 py-2 text-[0.95rem] font-medium text-paper press disabled:opacity-50",
  ghost: "inline-flex items-center justify-center gap-2 rounded-full bg-sheet px-4 py-2 text-[0.95rem] font-medium text-ink ring-1 ring-line hover:ring-ink/30 press disabled:opacity-50",
  leaf: "inline-flex items-center justify-center gap-2 rounded-full bg-leaf px-4 py-2 text-[0.95rem] font-medium text-white press disabled:opacity-50",
  risk: "inline-flex items-center justify-center gap-2 rounded-full bg-risk px-4 py-2 text-[0.95rem] font-medium text-white press disabled:opacity-50",
};
