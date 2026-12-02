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
    <div className="min-h-dvh bg-ground lg:grid lg:grid-cols-[16.5rem_1fr]">
      <div className="hidden border-r border-line bg-card lg:block"><aside className="sticky top-0 flex h-dvh flex-col px-4 py-5">
        <Link href="/" className="px-2"><Wordmark /></Link>
        <div className="mt-6 rounded-xl bg-ground px-3 py-2.5"><div className="text-[0.75rem] text-ink-3">{kind === "ca" ? t("ca_console") : t("your_business")}</div><div className="truncate text-[0.95rem] font-semibold leading-snug">{business}</div></div>
        <NavLinks kind={kind} variant="side" />
        <div className="mt-auto space-y-3 border-t border-line pt-4">
          {kind === "owner" && <AskDrawer label={t("ask")} variant="side" />}
          <div className="flex items-center justify-between gap-2"><LangSwitch />
            <form action={logout}><button aria-label={t("logout")} title={t("logout")} className="grid size-10 place-items-center rounded-xl text-ink-3 transition-colors duration-150 hover:bg-ground hover:text-ink"><LogOut className="size-5" /></button></form>
          </div>
        </div>
      </aside></div>
      <div className="min-w-0 pb-24 lg:pb-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-card/95 px-4 py-2.5 backdrop-blur lg:hidden">
          <Link href="/" aria-label="Lekha.ai"><Wordmark className="[&>span:last-child]:hidden min-[420px]:[&>span:last-child]:inline" /></Link>
          <div className="flex items-center gap-1"><LangSwitch />
            <form action={logout}><button aria-label={t("logout")} className="grid size-10 place-items-center rounded-xl text-ink-3 hover:bg-ground"><LogOut className="size-5" /></button></form>
          </div>
        </header>
        {demo && <DemoBanner />}
        <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9">{children}</main>
      </div>
      <NavLinks kind={kind} variant="bottom" />
      {kind === "owner" && <div className="lg:hidden"><AskDrawer label={t("ask")} variant="fab" /></div>}
    </div>
  );
}
