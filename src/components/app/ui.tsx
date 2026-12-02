import Link from "next/link";
import { Chip, type ChipTone } from "@/components/brand";
import type { FilingStatus } from "@/db/schema";

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div className="min-w-0">
        <h1 className="headline text-[1.75rem] sm:text-[2rem]">{title}</h1>
        {sub && <p className="mt-1 text-[1rem] text-ink-2">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Panel({ children, className = "", title, action }: { children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode }) {
  return (
    <section className={`min-w-0 overflow-hidden rounded-[var(--radius)] border border-line bg-card ${className}`}>
      {title && (
        <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 className="text-[1rem] font-semibold">{title}</h2>{action}
        </div>
      )}
      {children}
    </section>
  );
}

const FILING: Record<FilingStatus, ChipTone> = { filed: "safe", not_filed: "risk", not_checked: "ink" };
export function FilingChip({ status, label }: { status: FilingStatus; label: string }) {
  return <Chip tone={FILING[status]}>{label}</Chip>;
}

export function ButtonLink({ href, children, tone = "ink" }: { href: string; children: React.ReactNode; tone?: "ink" | "ghost" | "band" }) {
  return <Link href={href} className={tone === "ghost" ? btn.ghost : btn.ink}>{children}</Link>;
}

const base = "press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-[0.95rem] font-medium disabled:pointer-events-none disabled:opacity-50";
export const btn = {
  ink: `${base} bg-band text-band-ink hover:bg-band-2`,
  ghost: `${base} border border-line-strong bg-card text-ink hover:border-ink-3`,
  safe: `${base} bg-safe text-white hover:brightness-110`,
  risk: `${base} bg-risk text-white hover:brightness-110`,
  /** Kept for older call sites: same as safe. */
  leaf: `${base} bg-safe text-white hover:brightness-110`,
};

/** A rupee amount at the standee's scale. */
export function Amount({ value, tone, className = "" }: { value: string; tone?: "safe" | "risk" | "ink"; className?: string }) {
  const c = tone === "safe" ? "text-safe" : tone === "risk" ? "text-risk" : "text-ink";
  return <span className={`amount ${c} ${className}`}>{value}</span>;
}
