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
      <nav className="mt-6 space-y-1">
        {items.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
            className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-[0.95rem] transition-colors duration-150 ${active(href) ? "bg-paper-2 font-medium text-ink ring-1 ring-line" : "text-ink-2 hover:bg-paper-2/70 hover:text-ink"}`}>
            <Icon className={`size-[18px] ${active(href) ? "text-cloth" : "text-ink-3"}`} strokeWidth={1.5} />{label}
          </Link>
        ))}
      </nav>
    );
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid border-t border-line bg-sheet/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
          className={`flex flex-col items-center gap-0.5 py-2.5 text-[0.75rem] font-medium ${active(href) ? "text-cloth" : "text-ink-3"}`}>
          <Icon className="size-[22px]" strokeWidth={active(href) ? 2 : 1.5} /><span className="max-w-full truncate px-1">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
