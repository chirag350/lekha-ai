"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Home, Receipt, ShieldCheck, Truck, FileSpreadsheet, Users, Wallet, FileWarning, MessageCircleQuestion, Gauge, CalendarCheck } from "lucide-react";
import { LogoMark } from "@/components/brand";

export function NavLinks({ kind, variant }: { kind: "owner" | "ca"; variant: "side" | "bottom" }) {
  const t = useTranslations();
  const path = usePathname();
  const items = kind === "owner"
    ? [
        { href: "/app", label: t("app.home"), Icon: Home },
        { href: "/app/compliance", label: t("app.compliance"), Icon: CalendarCheck },
        { href: "/app/bills", label: t("app.bills"), Icon: Receipt },
        { href: "/app/credit", label: t("app.credit"), Icon: ShieldCheck },
        { href: "/app/trucks", label: t("app.trucks"), Icon: Truck },
        { href: "/app/return", label: t("app.return"), Icon: FileSpreadsheet },
      ]
    : [
        { href: "/ca", label: t("ca.title"), Icon: Users },
        { href: "/ca/notices", label: t("ca.notices"), Icon: FileWarning },
        { href: "/ca/questions", label: t("ca.questions"), Icon: MessageCircleQuestion },
        { href: "/ca/earnings", label: t("ca.earnings"), Icon: Wallet },
        { href: "/ca/evals", label: t("ca.evals"), Icon: Gauge },
      ];
  const active = (href: string) => (href === "/app" || href === "/ca" ? path === href : path.startsWith(href));

  if (variant === "side")
    return (
      <nav className="space-y-1" data-tour="nav">
        {items.map(({ href, label, Icon }) => {
          const isAct = active(href);
          const ca = kind === "ca";
          const rowCls = ca
            ? isAct ? "bg-[#1D4ED8] font-medium text-white shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white"
            : isAct ? "bg-band font-medium text-band-ink" : "text-ink-2 hover:bg-ground hover:text-ink";
          const iconCls = ca
            ? isAct ? "text-white" : "text-slate-400"
            : isAct ? "text-mark" : "text-ink-3";
          return (
            <Link key={href} href={href} aria-current={isAct ? "page" : undefined} title={label}
              className={`flex h-12 items-center gap-3 rounded-2xl px-3.5 text-[1rem] transition-colors duration-150 group-data-[collapsed=true]/sb:justify-center group-data-[collapsed=true]/sb:px-0 ${rowCls}`}>
              <Icon className={`size-5 shrink-0 ${iconCls}`} strokeWidth={1.75} /><span className="truncate group-data-[collapsed=true]/sb:hidden">{label}</span>
            </Link>
          );
        })}
      </nav>
    );

  // Phones: four places plus Ask Lekha in the middle. Tax credit and Trucks are one tap away from Home.
  const bottom = kind === "owner" ? [items[0], items[1], null, items[2], items[5]] : items;
  return (
    <nav data-tour="nav" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-card/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {bottom.map((it) => it === null ? (
        <button key="ask" type="button" data-tour="ask" onClick={() => window.dispatchEvent(new Event("lekha:ask"))}
          className="flex flex-col items-center justify-end gap-1 pb-1.5 text-[0.72rem] font-semibold text-ink">
          <span className="-mt-6 grid size-14 place-items-center rounded-full bg-band shadow-[var(--shadow)] ring-4 ring-card"><LogoMark size={30} /></span>
          {t("app.ask")}
        </button>
      ) : (
        <Link key={it.href} href={it.href} aria-current={active(it.href) ? "page" : undefined}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 py-1.5 text-[0.72rem] font-medium ${active(it.href) ? "text-ink" : "text-ink-3"}`}>
          <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors duration-150 ${active(it.href) ? "bg-mark" : ""}`}><it.Icon className="size-5" strokeWidth={active(it.href) ? 2 : 1.75} /></span>
          <span className="max-w-full truncate px-1">{it.label}</span>
        </Link>
      ))}
    </nav>
  );
}
