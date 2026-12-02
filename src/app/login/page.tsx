import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";
import { LoginCode } from "./LoginCode";

export default async function Login({ searchParams }: { searchParams: Promise<{ as?: string; setup?: string; expired?: string }> }) {
  const t = await getTranslations("login");
  const sp = await searchParams;
  return (
    <main className=" min-h-dvh">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/"><Wordmark /></Link><LangSwitch />
      </div>
      <div className="mx-auto grid max-w-5xl gap-10 px-4 pb-20 pt-6 sm:px-6 md:grid-cols-2 md:pt-14">
        <div>
          <h1 className="display text-[clamp(2.4rem,6vw,3.8rem)]">{t("title")}</h1>
          <p className="mt-4 max-w-sm text-[1.15rem] text-ink-2">{t("sub")}</p>
          <div className="mt-10 border-t border-dashed border-ink/20 pt-6">
            <p className="font-semibold">{t("or_demo")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href="/demo" className="press rounded-xl bg-blue hover:bg-blue-2 px-5 py-3 font-semibold text-white">{t("demo")}</a>
              <a href="/demo?as=accountant" className="rounded-xl border-2 border-ink/15 bg-card px-5 py-3 font-semibold">{t("demo_acc")}</a>
            </div>
          </div>
        </div>
        <LoginCode expired={!!sp.expired} />
      </div>
    </main>
  );
}
