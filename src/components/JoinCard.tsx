import Link from "next/link";
import { Wordmark, WhatsAppIcon, TelegramIcon } from "./brand";
import { LangSwitch } from "./LangSwitch";

export function JoinCard({ title, sub, whatsapp, telegram, waLabel, tgLabel }: { title: string; sub?: string; whatsapp?: string | null; telegram?: string | null; waLabel?: string; tgLabel?: string }) {
  return (
    <main className="ledger-soft min-h-dvh px-4 py-6">
      <div className="mx-auto max-w-lg">
        <div className="flex items-center justify-between"><Link href="/"><Wordmark /></Link><LangSwitch /></div>
        <div className="mt-12 rounded-2xl bg-sheet p-7 shadow-[var(--shadow-lg)] ring-1 ring-line sm:p-9">
          <h1 className="headline text-[clamp(1.9rem,6vw,2.6rem)]">{title}</h1>
          {sub && <p className="mt-3 text-[1.1rem] text-ink-2">{sub}</p>}
          <div className="mt-7 flex flex-col gap-3">
            {whatsapp && <a href={whatsapp} className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-wa font-semibold text-white"><WhatsAppIcon />{waLabel}</a>}
            {telegram && <a href={telegram} className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#229ed9] font-semibold text-white"><TelegramIcon />{tgLabel}</a>}
          </div>
        </div>
      </div>
    </main>
  );
}
