import { getTranslations } from "next-intl/server";
import { ArrowDown } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand";
import { channelLinks } from "@/lib/links";
import { Phone } from "./Phone";

export async function Hero() {
  const t = await getTranslations("hero");
  const links = channelLinks("Hi");
  const primary = links.whatsapp ?? "#try";

  return (
    <section className="ledger relative overflow-hidden [--margin-x:1.25rem] sm:[--margin-x:2.5rem]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-12 lg:gap-8 lg:pb-16 lg:pt-12">
        <div className="pl-6 sm:pl-10 lg:col-span-7 lg:pl-14">
          <h1 className="display text-[clamp(2.75rem,7.6vw,5.5rem)] text-ink">
            <span className="block">{t("title1")}</span>
            <span className="block text-cloth">{t("title2")}</span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-[1.15rem] leading-relaxed text-ink-2 sm:text-[1.25rem]">{t("sub")}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={primary} target={links.whatsapp ? "_blank" : undefined} rel="noreferrer"
              className="press inline-flex h-12 items-center gap-2.5 rounded-full bg-wa px-6 text-[1.05rem] font-medium text-white shadow-[0_1px_2px_rgb(0_0_0/0.08)] hover:bg-wa-deep">
              <WhatsAppIcon className="size-5" />{t("cta")}
            </a>
            <a href="#try" className="press inline-flex h-12 items-center gap-2 rounded-full border border-ink/15 bg-sheet px-5 text-[1.05rem] font-medium text-ink hover:border-ink/35">
              {t("cta2")}<ArrowDown className="size-4" />
            </a>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <Phone />
        </div>
      </div>
    </section>
  );
}
