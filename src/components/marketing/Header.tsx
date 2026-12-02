import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";

export async function Header() {
  const t = await getTranslations("nav");
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">{t("skip")}</a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link href="/" aria-label="Lekha.ai home" className="shrink-0"><Wordmark className="[&>span:last-child]:hidden min-[400px]:[&>span:last-child]:inline" /></Link>
        <nav className="hidden items-center gap-6 text-[0.95rem] text-ink-2 lg:flex">
          <a href="#how" className="transition-colors duration-150 hover:text-ink">{t("how")}</a>
          <a href="#features" className="transition-colors duration-150 hover:text-ink">{t("features")}</a>
          <a href="#accountants" className="transition-colors duration-150 hover:text-ink">{t("accountants")}</a>
          <a href="#pricing" className="transition-colors duration-150 hover:text-ink">{t("pricing")}</a>
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <LangSwitch />
          <Link href="/login" className="whitespace-nowrap px-2 py-2 text-[0.95rem] font-medium text-ink-2 transition-colors duration-150 hover:text-ink">{t("login")}</Link>
          <Link href="/demo" className="press hidden h-9 items-center whitespace-nowrap rounded-full bg-ink px-4 text-[0.95rem] font-medium text-paper transition-colors duration-150 hover:bg-ink-2 sm:inline-flex">{t("demo")}</Link>
        </div>
      </div>
    </header>
  );
}
