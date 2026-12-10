import Link from "next/link";
import { Chip, type ChipTone } from "@/components/brand";
import type { FilingStatus } from "@/db/schema";

/** Page heading with distinct role/section eyebrow and one plain line saying what this screen is for. */
export function PageTitle({ title, sub, right, badge, icon }: { title: string; sub?: string; right?: React.ReactNode; badge?: string; icon?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
      <div className="min-w-0">
        {(badge || icon) && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-[0.76rem] font-semibold uppercase tracking-wider text-ink-2 ring-1 ring-line">
            {icon}{badge}
          </div>
        )}
        <h1 className="text-[1.85rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[2.25rem]">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-[1.02rem] leading-relaxed text-ink-2">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Panel({ children, className = "", title, action }: { children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode }) {
  return (
    <section className={`min-w-0 overflow-hidden rounded-[20px] bg-card ring-1 ring-line ${className}`}>
      {title && (
        <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 className="text-[1.05rem] font-semibold">{title}</h2>{action}
        </div>
      )}
      {children}
    </section>
  );
}

/** A money figure with a plain line under it saying what it means. */
export function Stat({ label, value, note, tone = "ink", href }: { label: string; value: string; note?: string; tone?: "safe" | "risk" | "ink" | "muted"; href?: string }) {
  const c = tone === "safe" ? "text-safe" : tone === "risk" ? "text-risk" : tone === "muted" ? "text-ink-2" : "text-ink";
  const dot = tone === "safe" ? "bg-safe" : tone === "risk" ? "bg-risk" : tone === "muted" ? "bg-ink-3" : "bg-ink";
  const body = (
    <>
      <div className="flex items-start gap-2 text-[0.92rem] font-medium leading-snug text-ink-2"><span className={`mt-[0.35em] size-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" /><span>{label}</span></div>
      <div className={`amount mt-3 text-[clamp(1.6rem,2.6vw,2.1rem)] ${c}`}>{value}</div>
      {note && <div className="mt-2 text-[0.88rem] leading-snug text-ink-3">{note}</div>}
    </>
  );
  const cls = "block rounded-[20px] bg-card p-5 ring-1 ring-line";
  return href ? <Link href={href} className={`${cls} lift hover:ring-line-strong`}>{body}</Link> : <div className={cls}>{body}</div>;
}

const FILING: Record<FilingStatus, ChipTone> = { filed: "safe", not_filed: "risk", not_checked: "ink" };
export function FilingChip({ status, label }: { status: FilingStatus; label: string }) {
  return <Chip tone={FILING[status]}>{label}</Chip>;
}

export function ButtonLink({ href, children, tone = "ink" }: { href: string; children: React.ReactNode; tone?: "ink" | "ghost" | "band" }) {
  return <Link href={href} className={tone === "ghost" ? btn.ghost : btn.ink}>{children}</Link>;
}

const base = "press inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[0.95rem] font-medium disabled:pointer-events-none disabled:opacity-50";
export const btn = {
  ink: `${base} bg-band text-band-ink hover:bg-band-2`,
  ghost: `${base} bg-card text-ink ring-1 ring-line-strong hover:ring-ink-3`,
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
