import { getTranslations } from "next-intl/server";
import { ArrowDown, Check } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand";
import { channelLinks } from "@/lib/links";
import { Phone } from "./Phone";

export async function Hero() {
  const t = await getTranslations("hero");
  const links = channelLinks("Hi");
  const primary = links.whatsapp ?? "#try";

  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-x-8 gap-y-14 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:pb-16 lg:pt-10">
        <div className="lg:col-span-6">
          <h1 className="display text-[clamp(2.9rem,7vw,5.6rem)] text-ink">
            <span className="block">{t("title1")}</span>
            <span className="block text-band-2">{t("title2")}</span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-[1.15rem] leading-relaxed text-ink-2 sm:text-[1.25rem]">{t("sub")}</p>

          <div className="mt-9 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center">
            <a href={primary} target={links.whatsapp ? "_blank" : undefined} rel="noreferrer"
              className="press inline-flex min-h-13 items-center justify-center gap-2.5 rounded-xl bg-wa px-6 text-[1.05rem] font-medium text-white shadow-[var(--shadow-sm)] hover:bg-wa-deep">
              <WhatsAppIcon className="size-5" />{t("cta")}
            </a>
            <a href="#try" className="press inline-flex min-h-13 items-center justify-center gap-2 rounded-xl border border-line-strong bg-card px-5 text-[1.05rem] font-medium text-ink hover:border-ink-3">
              {t("cta2")}<ArrowDown className="size-4" />
            </a>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2.5 text-[0.98rem] text-ink-2">
            {(["promise1", "promise2", "promise3"] as const).map((k) => (
              <li key={k} className="inline-flex items-center gap-2"><Check className="size-4 text-safe" strokeWidth={2.5} />{t(k)}</li>
            ))}
          </ul>
        </div>

        <div className="relative lg:col-span-6">
          <Phone />
          <p className="mt-5 text-center text-[0.85rem] text-ink-3 xl:pl-[17rem]">{t("demo_note")}</p>
        </div>
      </div>
    </section>
  );
}
