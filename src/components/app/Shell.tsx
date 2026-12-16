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
import { WhatsAppWhy } from "@/components/WhatsAppNote";
import { whatsappPublic } from "@/lib/links";
import { logout } from "@/app/app/actions";

// Hidden when the sidebar is folded to icons.
const wide = "group-data-[collapsed=true]/sb:hidden";

export async function Shell({ children, business, demo }: { children: React.ReactNode; business: string; demo: boolean; kind?: "owner" }) {
  const t = await getTranslations("app");
  const initial = (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mark text-[1.05rem] font-semibold text-ink" aria-hidden="true">
      {business.slice(0, 1)}
    </span>
  );

  const sidebar = (
    <>
      <div className="flex items-center gap-3 rounded-2xl bg-mark-soft/55 px-3 py-3 ring-1 ring-mark/40 group-data-[collapsed=true]/sb:justify-center group-data-[collapsed=true]/sb:bg-transparent group-data-[collapsed=true]/sb:p-0" title={business}>
        {initial}
        <div className={`min-w-0 ${wide}`}>
          <div className="text-[0.74rem] font-semibold uppercase tracking-wider text-amber">{t("your_business")}</div>
          <div className="truncate text-[0.98rem] font-semibold leading-snug text-ink">{business}</div>
        </div>
      </div>
      <SendBillButton className="w-full group-data-[collapsed=true]/sb:px-0" labelClassName={wide} tour="send" />
      <NavLinks variant="side" />
      <div className="mt-auto space-y-3">
        <AskCard title={t("ask")} sub={t("ask_side_d")} />
        <div className="space-y-2 border-t border-line pt-4">
          {!whatsappPublic && <div className={`px-1 ${wide}`}><WhatsAppWhy id="app-wa-why" trigger="link" className="text-[0.84rem]" /></div>}
          <div className={wide}><LangSwitch /></div>
          <form action={logout}>
            <button title={t("logout")} className="inline-flex min-h-10 w-full items-center gap-2 whitespace-nowrap rounded-full px-3 text-[0.92rem] font-medium text-ink-2 transition-colors duration-150 hover:bg-ground hover:text-ink group-data-[collapsed=true]/sb:justify-center group-data-[collapsed=true]/sb:px-0">
              <LogOut className="size-[18px] shrink-0" strokeWidth={1.75} /><span className={wide}>{t("logout")}</span>
            </button>
          </form>
        </div>
      </div>
    </>
  );

  return (
    <SidebarFrame tone="owner" brand={<Link href="/" className="min-w-0 px-1"><Wordmark className="group-data-[collapsed=true]/sb:[&>span:last-child]:hidden" /></Link>} sidebar={sidebar}>
      <div className="min-w-0 pb-28 lg:pb-0">
        {/* Phones and tablets: a top bar; navigation lives in the bottom bar. */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-card/95 px-4 py-2.5 text-ink backdrop-blur lg:hidden">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mark text-[0.95rem] font-semibold text-ink" aria-hidden="true">{business.slice(0, 1)}</span>
          <span className="min-w-0 flex-1 truncate font-semibold">{business}</span>
          <LangSwitch />
          <form action={logout}><button aria-label={t("logout")} title={t("logout")} className="grid size-10 place-items-center rounded-full text-ink-3 hover:bg-ground"><LogOut className="size-5" /></button></form>
        </header>
        {demo && <DemoBanner kind="owner" />}
        <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</main>
      </div>
      <NavLinks variant="bottom" />
      <AskDrawer />
    </SidebarFrame>
  );
}
