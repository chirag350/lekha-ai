"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Home, Receipt, ShieldCheck, Truck, FileSpreadsheet, Users, Wallet, FileWarning, MessageCircleQuestion, Gauge } from "lucide-react";

export function NavLinks({ kind, variant }: { kind: "owner" | "ca"; variant: "side" | "bottom" }) {
  const t = useTranslations();
  const path = usePathname();
  const items = kind === "owner"
    ? [
        { href: "/app", label: t("app.home"), Icon: Home },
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
      <nav className="mt-5 space-y-0.5">
        {items.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
            className={`flex h-11 items-center gap-3 rounded-xl px-3 text-[0.98rem] transition-colors duration-150 ${active(href) ? "bg-band font-medium text-band-ink" : "text-ink-2 hover:bg-ground hover:text-ink"}`}>
            <Icon className={`size-[19px] ${active(href) ? "text-band-ink" : "text-ink-3"}`} strokeWidth={1.75} />{label}
          </Link>
        ))}
      </nav>
    );
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid border-t border-line bg-card/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
          className={`flex min-h-14 flex-col items-center justify-center gap-1 py-1.5 text-[0.72rem] font-medium ${active(href) ? "text-band" : "text-ink-3"}`}>
          <span className={`grid h-7 w-12 place-items-center rounded-full transition-colors duration-150 ${active(href) ? "bg-blue-soft" : ""}`}><Icon className="size-[20px]" strokeWidth={active(href) ? 2 : 1.75} /></span><span className="max-w-full truncate px-1">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
