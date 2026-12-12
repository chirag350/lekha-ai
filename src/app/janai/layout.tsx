import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LogOut } from "lucide-react";
import { requireOperator } from "@/lib/guard";
import { Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";
import { TourButton } from "@/components/Tour";
import { JANAI_OPERATOR_NAME } from "@/db/demo-names";
import { logout } from "@/app/app/actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "JanAI Café — Lekha.ai · Bills, taxes and deadlines for Indian businesses",
};

/** JanAI Café operator workspace: phone-first, and roomy on a café desktop. */
export default async function JanaiLayout({ children }: { children: React.ReactNode }) {
  const op = await requireOperator();
  const t = await getTranslations("janai");
  const demo = op.name === JANAI_OPERATOR_NAME;
  return (
    <div className="min-h-dvh bg-[#FBF7E9]">
      <header className="sticky top-0 z-30 border-b border-band-2 bg-band text-band-ink">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/janai" className="flex min-w-0 items-center gap-2.5">
            <Wordmark light className="[&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
            <span className="whitespace-nowrap rounded-full bg-mark px-3 py-0.5 text-[0.78rem] font-bold uppercase tracking-wide text-ink max-[380px]:hidden">{t("workspace")}</span>
          </Link>
          <span className="hidden min-w-0 truncate text-[0.9rem] text-band-ink/70 xl:block">{t("operator", { name: (op.name ?? "").replace(/^Demo: /, "") })}</span>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {demo && <TourButton auto />}
            <LangSwitch />
            <form action={logout}>
              <button title={t("logout")} aria-label={t("logout")} className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[0.9rem] font-medium text-band-ink/80 hover:bg-band-2 hover:text-white">
                <LogOut className="size-[18px]" strokeWidth={1.75} /><span className="hidden lg:inline">{t("logout")}</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
