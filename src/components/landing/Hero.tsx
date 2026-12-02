import { Fragment } from "react";
import { getTranslations } from "next-intl/server";
import { channelLinks } from "@/lib/links";
import { ArrowBtn } from "./ui";
import { HeroArt } from "./HeroArt";
import { AppWindow } from "./Windows";
import { WaLoop } from "./WaLoop";

/** The dealt collage hero: words on the left five columns, the product's window on a lit frame on the right six. */
export async function Hero() {
  const t = await getTranslations();
  const wa = channelLinks("Hi").whatsapp ?? "#try";
  const words = t("lp.h1").split(" ");
  // h1 lines: rise out of word masks once on load (CSS only, so it never waits for script)
  return (
    <section id="top" className="relative px-4 pb-6 pt-24 sm:min-h-[100svh] sm:px-6 lg:h-[100svh] lg:min-h-[760px] lg:pb-16 lg:pt-[120px]" aria-labelledby="hero-h">
      <div className="wrap mx-auto grid max-w-[1200px] gap-x-6 gap-y-8 lg:h-full lg:grid-cols-12">
        <div className="lg:col-span-5 lg:pt-2">
          <h1 id="hero-h" className="display text-[clamp(2.6rem,4.6vw,4rem)] leading-[1.02]">
            {words.map((w, i) => <Fragment key={i}><span className="enter-word"><span style={{ "--l": i } as React.CSSProperties}>{w}</span></span>{i < words.length - 1 ? " " : ""}</Fragment>)}
          </h1>
          <p className="enter-up mt-6 max-w-[34rem] text-[1.15rem] leading-[1.55] text-ink-2 lg:text-[1.25rem]" style={{ "--i": 0 } as React.CSSProperties}>{t("lp.lead")}</p>
          <div className="enter-up mt-8 flex flex-col gap-3 min-[480px]:flex-row" style={{ "--i": 1 } as React.CSSProperties}>
            <ArrowBtn href={wa} external className="px-5 text-base">{t("hero.cta")}</ArrowBtn>
            <ArrowBtn href="/demo" tone="line" className="px-5 text-base">{t("lp.demo")}</ArrowBtn>
          </div>
          <p className="enter-up mt-6 text-[15px] text-ink-3" style={{ "--i": 2 } as React.CSSProperties}>{t("lp.proof")}</p>
        </div>
        <div className="enter-settle relative h-[300px] overflow-hidden rounded-lg sm:h-[440px] lg:col-span-6 lg:col-start-7 lg:h-full" data-visual>
          <HeroArt />
          {/* the product's main window, cut by the frame's right and bottom edges */}
          <div className="absolute -bottom-10 left-4 top-4 [mask-image:linear-gradient(to_bottom,black_70%,transparent)] lg:[mask-image:none] w-[calc(100%-16px+28px)] sm:left-10 sm:top-10 sm:w-[calc(100%-40px+28px)] lg:left-16 lg:top-16 lg:w-[calc(100%-64px+28px)]">
            <AppWindow />
          </div>
          {/* the one small card: the result, on WhatsApp */}
          <div className="absolute bottom-8 left-8 hidden w-[300px] sm:block">
            <WaLoop />
          </div>
        </div>
      </div>
    </section>
  );
}
