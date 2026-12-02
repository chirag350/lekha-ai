import { getTranslations } from "next-intl/server";
import { BookOpenCheck, MailWarning, Mic } from "lucide-react";
import { Chip, LogoMark } from "@/components/brand";
import { VoiceWave } from "./VoiceWave";

/** Lekha's own answer card: the question, the answer, the law it came from. */
export async function AskNotice() {
  const t = await getTranslations();
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="rounded-2xl border border-line bg-card p-6 sm:p-8 lg:col-span-7">
        <h3 className="headline text-[clamp(1.8rem,3.2vw,2.5rem)]">{t("ask.title")}</h3>
        <p className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-ink-2">{t("ask.sub")}</p>
        <div className="mt-7 overflow-hidden rounded-xl border border-line">
          <p className="bg-ground px-4 py-3 text-[1rem] text-ink-2">{t("ask.q")}</p>
          <div className="flex gap-3 px-4 py-4">
            <LogoMark size={28} className="shrink-0" />
            <div>
              <p className="text-[1.05rem] font-medium">{t("ask.a")}</p>
              <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-blue-soft px-2 py-1 text-[0.85rem] text-blue"><BookOpenCheck className="size-4" strokeWidth={1.75} />{t("ask.source")}</p>
            </div>
          </div>
        </div>
        <p className="mt-4 text-[0.95rem] text-ink-3">{t("ask.notsure")}</p>
      </div>

      <div className="flex flex-col rounded-2xl border border-line bg-card p-6 sm:p-8 lg:col-span-5">
        <h3 className="headline text-[clamp(1.8rem,3.2vw,2.5rem)]">{t("notice.title")}</h3>
        <p className="mt-3 text-[1.05rem] leading-relaxed text-ink-2">{t("notice.sub")}</p>
        <div className="mt-7 flex-1 rounded-xl border border-line p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-medium"><MailWarning className="size-[18px] text-ink-3" strokeWidth={1.75} />{t("notice.name")}</span>
            <Chip tone="risk">{t("notice.days")}</Chip>
          </div>
          <ol className="mt-5 space-y-3.5">
            {(["s1", "s2", "s3"] as const).map((k, i) => (
              <li key={k} className="flex gap-3 text-[1rem]">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ground-2 text-[0.8rem] font-semibold text-ink-2">{i + 1}</span>{t(`notice.${k}`)}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="grid items-center gap-8 rounded-2xl border border-line bg-card p-6 sm:p-8 lg:col-span-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h3 className="headline text-[clamp(1.8rem,3.2vw,2.5rem)]">{t("voice.title")}</h3>
          <p className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-ink-2">{t("voice.sub")}</p>
          <p className="mt-4 inline-flex items-center gap-2 text-[0.95rem] text-ink-3"><Mic className="size-4" strokeWidth={1.75} />{t("voice.engine")}</p>
        </div>
        <div className="lg:col-span-6"><VoiceWave label={t("voice.heard")} /></div>
      </div>
    </div>
  );
}
