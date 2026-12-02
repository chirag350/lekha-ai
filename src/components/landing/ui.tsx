import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { twMerge } from "tailwind-merge";

/** The dealt button: solid cobalt, an arrow that steps right on hover; press on click. */
export function ArrowBtn({ href, children, external, tone = "solid", className = "" }:
  { href: string; children: React.ReactNode; external?: boolean; tone?: "solid" | "line" | "light"; className?: string }) {
  const cls = tone === "solid" ? "bg-blue text-white hover:bg-blue-2"
    : tone === "light" ? "bg-band-ink text-ink hover:bg-white"
    : "border border-line-strong bg-card text-ink hover:border-ink-3";
  const inner = <>{children}<ArrowRight className="arrow size-4 shrink-0" strokeWidth={2} /></>;
  const c = twMerge(`btn-arrow press inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded px-4 text-[15px] font-medium ${cls}`, className);
  if (external || href.startsWith("http")) return <a href={href} target="_blank" rel="noreferrer" className={c}>{inner}</a>;
  return <Link href={href} className={c}>{inner}</Link>;
}

/** A section box: the h2 first, 120px under the section top (96 on a phone). */
export function Section({ id, children, className = "", dark = false, h = 1 }: { id?: string; children: React.ReactNode; className?: string; dark?: boolean; h?: 1 | 2 }) {
  return (
    <section id={id} className={`relative ${h === 2 ? "lg:min-h-[200svh]" : "lg:min-h-[100svh]"} px-4 pb-16 pt-24 sm:px-6 lg:pt-[120px] ${dark ? "dark-ground bg-band text-band-ink" : ""} ${className}`}>
      <div className="wrap mx-auto max-w-[1200px]">{children}</div>
    </section>
  );
}

export function H2({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`display max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.6rem)] ${className}`}>{children}</h2>;
}
