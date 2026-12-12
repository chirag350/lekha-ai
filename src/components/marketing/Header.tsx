import Link from "next/link";
import { Play } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";
import { MobileNav } from "./MobileNav";

export async function Header() {
  const t = await getTranslations("nav");
  const links = [
    { href: "#demo", label: t("how") },
    { href: "#features", label: t("features") },
    { href: "#compliance", label: t("compliance") },
    { href: "#pricing", label: t("pricing") },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ground/80 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-band focus:px-3 focus:py-2 focus:text-band-ink">{t("skip")}</a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-3 min-[360px]:gap-3 min-[360px]:px-4 sm:gap-6 sm:px-6">
        <Link href="/" aria-label="Lekha.ai" className="shrink-0"><Wordmark className="[&>span:last-child]:hidden min-[420px]:[&>span:last-child]:inline" /></Link>
        <nav className="hidden items-center gap-6 text-[0.95rem] text-ink-2 xl:flex">
          {links.map((l) => <a key={l.href} href={l.href} className="draw whitespace-nowrap transition-colors duration-150 hover:text-ink">{l.label}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
          <LangSwitch />
          <a href="/story#architecture" className="draw hidden min-h-11 items-center whitespace-nowrap px-2 text-[0.95rem] font-medium text-ink-2 transition-colors duration-150 hover:text-ink md:inline-flex">{t("judges")}</a>
          <a href="/story" aria-label={t("story")} className="press hidden min-h-10 items-center gap-2 md:inline-flex whitespace-nowrap rounded-full py-1 pl-1 pr-4 text-[0.95rem] font-medium text-ink ring-1 ring-line-strong hover:ring-ink-3 sm:pr-4">
            <span className="grid size-8 place-items-center rounded-full bg-mark"><Play className="ml-0.5 size-3.5" fill="currentColor" /></span><span>{t("story")}</span>
          </a>
          <Link href="/login" className="hidden min-h-11 items-center whitespace-nowrap px-2 text-[0.95rem] font-medium text-ink-2 transition-colors duration-150 hover:text-ink md:inline-flex">{t("login")}</Link>
          <MobileNav links={links} extra={[{ href: "/story#architecture", label: t("judges"), className: "md:hidden" }, { href: "/story", label: t("story"), className: "md:hidden" }, { href: "/login", label: t("login"), className: "md:hidden" }]} labels={{ open: t("menu"), close: t("close") }} />
          <a href="#roles" className="press inline-flex min-h-10 items-center whitespace-nowrap rounded-full bg-band px-3 text-[0.9rem] min-[360px]:px-3.5 font-medium text-band-ink hover:bg-band-2 sm:px-4 sm:text-[0.95rem]"><span className="sm:hidden">{t("demo_short")}</span><span className="hidden sm:inline">{t("demo")}</span></a>
        </div>
      </div>
    </header>
  );
}
