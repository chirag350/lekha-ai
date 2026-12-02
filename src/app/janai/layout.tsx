import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LogOut } from "lucide-react";
import { requireOperator } from "@/lib/guard";
import { Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/LangSwitch";
import { logout } from "@/app/app/actions";

export const dynamic = "force-dynamic";

/** JanAI Café operator workspace: one column, phone-first, no heavy assets. */
export default async function JanaiLayout({ children }: { children: React.ReactNode }) {
  const op = await requireOperator();
  const t = await getTranslations("janai");
  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/janai" className="flex items-center gap-2"><Wordmark /><span className="rounded-full bg-cloth px-2 py-0.5 text-[0.72rem] font-semibold text-cloth-ink">JanAI</span></Link>
          <div className="flex items-center gap-1"><LangSwitch />
            <form action={logout}><button aria-label={t("logout")} className="grid size-10 place-items-center rounded-full text-ink-3"><LogOut className="size-5" /></button></form>
          </div>
        </div>
        <p className="mx-auto max-w-xl px-4 pb-2 text-[0.85rem] text-ink-3">{t("operator", { name: (op.name ?? "").replace(/^Demo: /, "") })}</p>
      </header>
      <main className="mx-auto max-w-xl px-4 py-5">{children}</main>
    </div>
  );
}
