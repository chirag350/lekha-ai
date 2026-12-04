import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Radio, Smartphone } from "lucide-react";
import { TelegramIcon, WhatsAppIcon, Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";
import { RoleCards } from "@/components/RoleCards";
import { WhatsAppWhy } from "@/components/WhatsAppNote";
import { TryChat } from "@/components/marketing/TryChat";
import { channelLinks, whatsappOn } from "@/lib/links";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Try Lekha · Lekha.ai" };

/** The judges' page (the QR on the slide points here): Telegram on their phone, the web chat here, demo businesses, live screen. */
export default async function TryPage() {
  const t = await getTranslations("judge");
  const links = channelLinks("Hi");
  const phone = links.whatsapp ?? links.telegram;
  const qr = phone ? await QRCode.toString(phone, { type: "svg", margin: 0, color: { dark: "#111512", light: "#0000" } }) : null;
  const PhoneIcon = links.whatsapp ? WhatsAppIcon : TelegramIcon;

  return (
    <main className="min-h-dvh">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/"><Wordmark /></Link><LangSwitch />
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <h1 className="display text-[clamp(2rem,4.4vw,3rem)]">{t("title")}</h1>
        <p className="mt-2 max-w-2xl text-[1.05rem] text-ink-2">{t("sub")}</p>

        <div className="mt-6 grid gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <section aria-labelledby="door-phone" className="rounded-[20px] bg-card p-5 ring-1 ring-line">
              <h2 id="door-phone" className="flex items-center gap-2 text-[1.15rem] font-semibold"><Smartphone className="size-5" strokeWidth={1.75} />{t("tg_t")}</h2>
              {phone ? (
                <div className="mt-3 flex items-center gap-4">
                  {qr && <div className="hidden size-28 shrink-0 rounded-xl bg-ground p-2.5 ring-1 ring-line md:block" dangerouslySetInnerHTML={{ __html: qr }} />}
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.95rem] text-ink-2">{t("tg_d")}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <a href={phone} target="_blank" rel="noreferrer"
                        className={`press inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-full px-5 font-semibold text-white ${links.whatsapp ? "bg-wa hover:bg-wa-deep" : "bg-tg hover:bg-tg-deep"}`}>
                        <PhoneIcon className="size-5" />{t("tg_btn")}
                      </a>
                      {!whatsappOn && <WhatsAppWhy />}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-ink-2">{t("tg_off")}</p>
              )}
            </section>

            <Link href="/live" className="lift group flex items-center gap-3 rounded-[20px] bg-band px-5 py-4 text-band-ink">
              <Radio className="size-5 text-mark" strokeWidth={1.75} />
              <span className="flex-1 font-semibold">{t("live")}</span>
              <ArrowRight className="size-5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>

            <section aria-labelledby="door-demo">
              <h2 id="door-demo" className="text-[1.05rem] font-semibold">{t("demo_t")}</h2>
              <div className="mt-2"><RoleCards layout="list" /></div>
            </section>
          </div>

          <section aria-labelledby="door-web" className="lg:col-span-7">
            <h2 id="door-web" className="sr-only">{t("web_t")}</h2>
            <TryChat />
          </section>
        </div>
      </div>
    </main>
  );
}
