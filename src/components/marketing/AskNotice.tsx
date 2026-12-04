import { getTranslations } from "next-intl/server";
import { BookOpenCheck, Check, Lock } from "lucide-react";
import { Chip, LogoMark } from "@/components/brand";
import { Tile, Tray } from "./Tile";
import { VoiceWave } from "./VoiceWave";

export async function Ask({ className = "" }: { className?: string }) {
  const t = await getTranslations("ask");
  return (
    <Tile title={t("title")} sub={t("sub")} className={className}>
      <Tray className="flex min-h-56 flex-1 flex-col justify-end gap-3 p-4">
        <p className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-band px-4 py-2.5 text-[0.98rem] text-band-ink">{t("q")}</p>
        <div className="flex max-w-[92%] gap-3 rounded-2xl rounded-tl-sm bg-card px-4 py-3 ring-1 ring-line">
          <LogoMark size={26} className="shrink-0" />
          <div>
            <p className="text-[1rem] font-medium">{t("a")}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-blue-soft px-2 py-1 text-[0.8rem] text-blue"><BookOpenCheck className="size-3.5" strokeWidth={1.75} />{t("source")}</p>
          </div>
        </div>
      </Tray>
      <p className="mt-3 text-[0.85rem] text-ink-3">{t("notsure")}</p>
    </Tile>
  );
}

export async function Notice({ className = "" }: { className?: string }) {
  const t = await getTranslations("notice");
  return (
    <Tile title={t("title")} sub={t("sub")} className={className}>
      <Tray className="bg-card p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <span className="text-[0.92rem] font-medium">{t("name")}</span>
          <Chip tone="risk">{t("days")}</Chip>
        </div>
        <ol className="mt-4 space-y-2.5">
          {(["s1", "s2", "s3"] as const).map((k, i) => (
            <li key={k} className="flex gap-2.5 text-[0.92rem] leading-snug">
              <span className="kbd grid size-5 shrink-0 place-items-center rounded-full bg-ground-2 text-ink-2">{i + 1}</span>{t(k)}
            </li>
          ))}
        </ol>
      </Tray>
    </Tile>
  );
}

export async function Voice({ className = "" }: { className?: string }) {
  const t = await getTranslations("voice");
  return (
    <Tile title={t("title")} sub={t("sub")} className={className}>
      <VoiceWave label={t("heard")} />
      <p className="mt-3 text-[0.85rem] text-ink-3">{t("engine")}</p>
    </Tile>
  );
}

/** The approval gate, shown as what the owner actually sees: four PIN dots and one button. */
export async function Approve({ className = "" }: { className?: string }) {
  const t = await getTranslations();
  return (
    <Tile title={t("hero.promise3")} sub={t("agents.youd")} className={className}>
      <Tray className="bg-card p-5">
        <div className="flex justify-center gap-3" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => <span key={i} className="size-3.5 rounded-full bg-ink" />)}
        </div>
        <span className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-full bg-safe text-[0.95rem] font-medium text-white"><Check className="size-4" strokeWidth={2.5} />{t("ret.approve")}</span>
      </Tray>
      <p className="mt-3 inline-flex items-center gap-2 text-[0.85rem] text-ink-3"><Lock className="size-3.5" strokeWidth={1.75} />{t("agents.pin_log")}</p>
    </Tile>
  );
}
