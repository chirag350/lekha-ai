import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";
import { channelLinks } from "@/lib/links";
import { NavMenu, MegaWord } from "./NavClient";
import { ArrowBtn } from "./ui";

/** nav-mega: fixed, opaque, one hairline; one word opens a full-width panel; the main action is the one button. */
export async function Nav() {
  const t = await getTranslations();
  const wa = channelLinks("Hi").whatsapp ?? "#try";
  const words = [
    { href: "#how", label: t("lp.nav_how") }, { href: "#try", label: t("lp.nav_try") },
    { href: "#accountants", label: t("lp.nav_acc") }, { href: "#pricing", label: t("lp.nav_pricing") }, { href: "#faq", label: t("lp.nav_faq") },
  ];
  const mega = [
    { href: "#app", title: t("credit.panel"), d: t("credit.title") },
    { href: "#features", title: t("truck.panel"), d: t("truck.title") },
    { href: "#features", title: t("lp.notice"), d: t("notice.title") },
    { href: "#features", title: t("agents.rules"), d: t("ask.title") },
  ];
  return (
    <header className="nav fixed inset-x-0 top-0 z-40 h-[72px] border-b border-line bg-ground">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-band-ink">{t("nav.skip")}</a>
      <div className="mx-auto flex h-full max-w-[1248px] items-center gap-6 px-4 sm:px-6">
        <Link href="#top" aria-label="Lekha.ai" className="shrink-0"><Wordmark /></Link>
        <nav aria-label={t("lp.nav_menu")} className="hidden items-center gap-7 lg:flex">
          <MegaWord label={t("lp.nav_product")} title={t("lp.mega_title")} items={mega} />
          {words.map((w) => <a key={w.href} href={w.href} className="draw whitespace-nowrap text-[15px] font-medium text-ink-2 transition-colors duration-150 hover:text-ink">{w.label}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block"><LangSwitch /></div>
          <Link href="/login" className="hidden min-h-11 items-center px-1 text-[15px] font-medium text-ink-2 hover:text-ink xl:inline-flex">{t("nav.login")}</Link>
          <ArrowBtn href={wa} external className="hidden sm:inline-flex">{t("hero.cta")}</ArrowBtn>
          <NavMenu words={[{ href: "#app", label: t("lp.nav_product") }, ...words, { href: "/login", label: t("nav.login") }]} label={t("lp.nav_menu")} />
        </div>
      </div>
    </header>
  );
}
