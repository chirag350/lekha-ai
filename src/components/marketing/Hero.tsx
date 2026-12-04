import { getTranslations } from "next-intl/server";
import { ArrowDown, Check } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand";
import { channelLinks } from "@/lib/links";
import { HeroDemo } from "./HeroDemo";

export async function Hero() {
  const t = await getTranslations("hero");
  const links = channelLinks("Hi");
  const primary = links.whatsapp ?? "#try";

  return (
    <section id="demo" className="relative">
      <div className="mx-auto grid max-w-7xl items-center gap-x-10 gap-y-12 px-4 pb-16 pt-10 sm:px-6 sm:pt-14 xl:min-h-[min(calc(100svh-4rem),56rem)] xl:grid-cols-12 xl:pb-14 xl:pt-6">
        <div className="xl:col-span-5">
          <h1 className="hero-title display text-[clamp(2.75rem,6.4vw,5.1rem)] text-ink">
            <span className="block">{t("title1")}</span>
            <span className="block"><span className="marker marker-draw">{t("title2")}</span></span>
          </h1>
          <p className="mt-6 max-w-[31rem] text-[1.12rem] leading-relaxed text-ink-2 sm:text-[1.2rem]">{t("sub")}</p>

          <div className="mt-8 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center">
            <a href={primary} target={links.whatsapp ? "_blank" : undefined} rel="noreferrer"
              className="press inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full bg-wa px-6 text-[1.05rem] font-medium text-white shadow-[var(--shadow-sm)] hover:bg-wa-deep">
              <WhatsAppIcon className="size-5" />{t("cta")}
            </a>
            <a href="#try" className="press inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-5 text-[1.05rem] font-medium text-ink ring-1 ring-line-strong hover:bg-card hover:ring-ink-3">
              {t("cta2")}<ArrowDown className="size-4" />
            </a>
          </div>

          <ul className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] text-ink-2">
            {(["promise1", "promise2", "promise3"] as const).map((k) => (
              <li key={k} className="inline-flex items-center gap-2"><Check className="size-4 text-safe" strokeWidth={2.5} />{t(k)}</li>
            ))}
          </ul>
          <a href="#stack" className="mt-6 inline-flex items-center gap-2 rounded-full bg-card px-3.5 py-1.5 text-[0.88rem] font-medium text-ink-2 ring-1 ring-line transition-colors hover:text-ink hover:ring-ink-3">
            <span className="size-1.5 rounded-full bg-mark ring-2 ring-ink/80" aria-hidden="true" />{t("built")}
          </a>
        </div>

        <div className="mx-auto w-full max-w-[44rem] xl:col-span-7 xl:max-w-none">
          <HeroDemo />
          <p className="mt-3 text-center text-[0.82rem] text-ink-3">{t("demo_note")}</p>
        </div>
      </div>
    </section>
  );
}
