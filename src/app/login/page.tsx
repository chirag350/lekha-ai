import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export const metadata: Metadata = {
  title: "Log in — Lekha.ai · Bills, taxes and deadlines for Indian businesses",
};
import Link from "next/link";
import { LangSwitch } from "@/components/LangSwitch";
import { RoleCards } from "@/components/RoleCards";
import { LoginCode } from "./LoginCode";
import { Wordmark } from "@/components/brand";
import { WhatsAppWhy } from "@/components/WhatsAppNote";
import { whatsappPublic } from "@/lib/links";

export default async function Login({ searchParams }: { searchParams: Promise<{ as?: string; setup?: string; expired?: string }> }) {
  const t = await getTranslations();
  const sp = await searchParams;
  return (
    <main className="min-h-dvh">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/"><Wordmark /></Link><LangSwitch />
      </div>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pb-20 pt-4 sm:px-6 md:pt-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6 max-lg:contents">
          <div className="max-lg:order-first"><h1 className="display text-[clamp(2.4rem,5.4vw,3.8rem)]">{t("login.title")}</h1>
          <p className="mt-4 max-w-md text-[1.15rem] text-ink-2">{t("login.sub")}</p>
          <ol className="mt-8 space-y-4">
            {(["step1", "step2", "step3"] as const).map((k, i) => (
              <li key={k} className="flex items-start gap-4 text-[1.05rem]">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[0.95rem] font-semibold text-mark">{i + 1}</span>
                <span className="pt-1.5">{t(`login.${k}`)}</span>
              </li>
            ))}
          </ol>
          {!whatsappPublic && (
            <WhatsAppWhy trigger="link" className="mt-6" />
          )}</div>
          <div className="mt-12 max-lg:mt-0 border-t border-line pt-8">
            <h2 className="text-[1.15rem] font-semibold">{t("roles.title")}</h2>
            <p className="mt-1 text-ink-2">{t("roles.sub")}</p>
            <div className="mt-5"><RoleCards layout="list" /></div>
          </div>
        </div>
        <div className="order-first lg:order-none lg:col-span-6"><LoginCode expired={!!sp.expired} /></div>
      </div>
    </main>
  );
}
