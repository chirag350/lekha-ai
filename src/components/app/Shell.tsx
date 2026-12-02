import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";
import { NavLinks } from "./NavLinks";
import { AskDrawer } from "./AskDrawer";
import { DemoBanner } from "./DemoBanner";
import { logout } from "@/app/app/actions";
import { LogOut } from "lucide-react";

export async function Shell({ children, business, demo, kind = "owner" }: { children: React.ReactNode; business: string; demo: boolean; kind?: "owner" | "ca" }) {
  const t = await getTranslations("app");
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-sheet px-4 py-5 lg:flex">
        <Link href="/" className="px-2"><Wordmark /></Link>
        <div className="mt-6 px-3 text-[0.875rem] leading-snug text-ink-3">{business}</div>
        <NavLinks kind={kind} variant="side" />
        <div className="mt-auto space-y-3">
          {kind === "owner" && <AskDrawer label={t("ask")} variant="side" />}
          <div className="flex items-center justify-between gap-2"><LangSwitch />
            <form action={logout}><button aria-label={t("logout")} title={t("logout")} className="grid size-10 place-items-center rounded-full text-ink-3 hover:bg-paper-2 hover:text-ink"><LogOut className="size-5" /></button></form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 pb-24 lg:pb-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/"><Wordmark /></Link>
          <div className="flex items-center gap-2"><LangSwitch />
            <form action={logout}><button aria-label={t("logout")} className="grid size-10 place-items-center rounded-full text-ink-3"><LogOut className="size-5" /></button></form>
          </div>
        </header>
        {demo && <DemoBanner />}
        <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</main>
      </div>
      <NavLinks kind={kind} variant="bottom" />
      {kind === "owner" && <div className="lg:hidden"><AskDrawer label={t("ask")} variant="fab" /></div>}
    </div>
  );
}
