import Link from "next/link";
import { Play } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";

export async function Header() {
  const t = await getTranslations("nav");
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ground/80 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-band focus:px-3 focus:py-2 focus:text-band-ink">{t("skip")}</a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link href="/" aria-label="Lekha.ai" className="shrink-0"><Wordmark className="[&>span:last-child]:hidden min-[420px]:[&>span:last-child]:inline" /></Link>
        <nav className="hidden items-center gap-7 text-[0.95rem] text-ink-2 lg:flex">
          <a href="#try" className="draw inline-flex items-center gap-2 font-semibold text-ink"><span className="size-2 rounded-full bg-risk live-dot" aria-hidden="true" />{t("try")}</a>
          {(["how", "features", "accountants", "pricing"] as const).map((k) => (
            <a key={k} href={k === "how" ? "#demo" : `#${k}`} className="draw transition-colors duration-150 hover:text-ink">{t(k)}</a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
          <LangSwitch />
          <a href="/story" aria-label={t("story")} className="press hidden min-h-10 items-center gap-2 min-[360px]:inline-flex whitespace-nowrap rounded-full py-1 pl-1 pr-1 text-[0.95rem] font-medium text-ink ring-1 ring-line-strong hover:ring-ink-3 sm:pr-4">
            <span className="grid size-8 place-items-center rounded-full bg-mark"><Play className="ml-0.5 size-3.5" fill="currentColor" /></span><span className="hidden sm:inline">{t("story")}</span>
          </a>
          <Link href="/login" className="hidden min-h-11 items-center whitespace-nowrap px-2 text-[0.95rem] font-medium text-ink-2 transition-colors duration-150 hover:text-ink min-[480px]:inline-flex">{t("login")}</Link>
          <a href="#roles" className="press inline-flex min-h-10 items-center whitespace-nowrap rounded-full bg-band px-3.5 text-[0.9rem] font-medium text-band-ink hover:bg-band-2 sm:px-4 sm:text-[0.95rem]"><span className="sm:hidden">{t("demo_short")}</span><span className="hidden sm:inline">{t("demo")}</span></a>
        </div>
      </div>
    </header>
  );
}
