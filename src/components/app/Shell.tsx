import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LogOut } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";
import { NavLinks } from "./NavLinks";
import { AskDrawer, AskCard } from "./AskDrawer";
import { DemoBanner } from "./DemoBanner";
import { SendBillButton } from "./DropZone";
import { SidebarFrame } from "./SidebarFrame";
import { logout } from "@/app/app/actions";

// Hidden when the sidebar is folded to icons.
const wide = "group-data-[collapsed=true]/sb:hidden";

export async function Shell({ children, business, demo, kind = "owner" }: { children: React.ReactNode; business: string; demo: boolean; kind?: "owner" | "ca" }) {
  const t = await getTranslations("app");
  const owner = kind === "owner";
  const initial = (
    <span className={`grid size-10 shrink-0 place-items-center rounded-full text-[1.05rem] font-semibold ${owner ? "bg-mark text-ink" : "bg-[#2563EB] text-white"}`} aria-hidden="true">
      {business.slice(0, 1)}
    </span>
  );

  const sidebar = (
    <>
      <div className={`flex items-center gap-3 rounded-2xl px-3 py-3 group-data-[collapsed=true]/sb:justify-center group-data-[collapsed=true]/sb:bg-transparent group-data-[collapsed=true]/sb:p-0 ${owner ? "bg-mark-soft/55 ring-1 ring-mark/40" : "bg-[#172844] ring-1 ring-white/10"}`} title={business}>
        {initial}
        <div className={`min-w-0 ${wide}`}>
          <div className={`text-[0.74rem] font-semibold uppercase tracking-wider ${owner ? "text-amber" : "text-[#93C5FD]"}`}>{owner ? t("your_business") : t("ca_console")}</div>
          <div className={`truncate text-[0.98rem] font-semibold leading-snug ${owner ? "text-ink" : "text-white"}`}>{business}</div>
        </div>
      </div>
      {owner && <SendBillButton className="w-full group-data-[collapsed=true]/sb:px-0" labelClassName={wide} tour="send" />}
      <NavLinks kind={kind} variant="side" />
      <div className="mt-auto space-y-3">
        {owner && <AskCard title={t("ask")} sub={t("ask_side_d")} />}
        <div className={`space-y-2 border-t pt-4 ${owner ? "border-line" : "border-white/15"}`}>
          <div className={wide}><LangSwitch /></div>
          <form action={logout}>
            <button title={t("logout")} className={`inline-flex min-h-10 w-full items-center gap-2 whitespace-nowrap rounded-full px-3 text-[0.92rem] font-medium transition-colors duration-150 group-data-[collapsed=true]/sb:justify-center group-data-[collapsed=true]/sb:px-0 ${owner ? "text-ink-2 hover:bg-ground hover:text-ink" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <LogOut className="size-[18px] shrink-0" strokeWidth={1.75} /><span className={wide}>{t("logout")}</span>
            </button>
          </form>
        </div>
      </div>
    </>
  );

  return (
    <SidebarFrame tone={kind} brand={<Link href="/" className="min-w-0 px-1"><Wordmark light={!owner} className="group-data-[collapsed=true]/sb:[&>span:last-child]:hidden" /></Link>} sidebar={sidebar}>
      <div className="min-w-0 pb-28 lg:pb-0">
        {/* Phones and tablets: a top bar; navigation lives in the bottom bar. */}
        <header className={`sticky top-0 z-30 flex items-center gap-3 border-b px-4 py-2.5 backdrop-blur lg:hidden ${owner ? "border-line bg-card/95 text-ink" : "border-[#1E3354] bg-[#0F1B2D]/95 text-white"}`}>
          <span className={`grid size-9 shrink-0 place-items-center rounded-full text-[0.95rem] font-semibold ${owner ? "bg-mark text-ink" : "bg-[#2563EB] text-white"}`} aria-hidden="true">{business.slice(0, 1)}</span>
          <span className="min-w-0 flex-1 truncate font-semibold">{business}</span>
          <LangSwitch />
          <form action={logout}><button aria-label={t("logout")} title={t("logout")} className={`grid size-10 place-items-center rounded-full ${owner ? "text-ink-3 hover:bg-ground" : "text-slate-300 hover:bg-white/10"}`}><LogOut className="size-5" /></button></form>
        </header>
        {demo && <DemoBanner kind={kind} />}
        <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</main>
      </div>
      <NavLinks kind={kind} variant="bottom" />
      {owner && <AskDrawer />}
    </SidebarFrame>
  );
}
