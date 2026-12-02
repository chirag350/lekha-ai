import { getTranslations } from "next-intl/server";
import { BookOpenCheck, MailWarning, Mic } from "lucide-react";
import { Stamp } from "@/components/brand";
import { VoiceWave } from "./VoiceWave";

export async function AskNotice() {
  const t = await getTranslations();
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Ask: the answer carries its law and the date it applies from. */}
      <div className="rounded-2xl bg-sheet p-6 ring-1 ring-line sm:p-8 lg:col-span-7">
        <h3 className="headline text-[clamp(1.8rem,3.2vw,2.5rem)]">{t("ask.title")}</h3>
        <p className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-ink-2">{t("ask.sub")}</p>
        <div className="mt-7 space-y-3 rounded-xl bg-[var(--wa-wall)] p-4">
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[var(--wa-out)] px-4 py-2.5 text-[1rem]">{t("ask.q")}</div>
          <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-white px-4 py-3 text-[1rem]">
            <p>{t("ask.a")}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-paper-2 px-2 py-1 text-[0.875rem] text-ink-2"><BookOpenCheck className="size-4 text-ink-3" strokeWidth={1.5} />{t("ask.source")}</p>
          </div>
        </div>
        <p className="mt-4 text-[0.95rem] text-ink-3">{t("ask.notsure")}</p>
      </div>
      {/* Notice: a letter from the department, turned into three steps. */}
      <div className="flex flex-col rounded-2xl bg-sheet p-6 ring-1 ring-line sm:p-8 lg:col-span-5">
        <h3 className="headline text-[clamp(1.8rem,3.2vw,2.5rem)]">{t("notice.title")}</h3>
        <p className="mt-3 text-[1.05rem] leading-relaxed text-ink-2">{t("notice.sub")}</p>
        <div className="ledger-soft mt-7 flex-1 rounded-xl p-5 ring-1 ring-line">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-medium"><MailWarning className="size-[18px] text-ink-3" strokeWidth={1.5} />{t("notice.name")}</span>
            <Stamp tone="risk" tilt={6} className="text-[0.7rem]">7 days</Stamp>
          </div>
          <ol className="mt-4 space-y-3">
            {(["s1", "s2", "s3"] as const).map((k, i) => (
              <li key={k} className="flex gap-3 text-[1rem]">
                <span className="tnum w-5 shrink-0 text-ink-3">{i + 1}</span>{t(`notice.${k}`)}
              </li>
            ))}
          </ol>
        </div>
      </div>
      {/* Voice */}
      <div className="grid items-center gap-6 rounded-2xl bg-sheet p-6 ring-1 ring-line sm:p-8 lg:col-span-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h3 className="headline text-[clamp(1.8rem,3.2vw,2.5rem)]">{t("voice.title")}</h3>
          <p className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-ink-2">{t("voice.sub")}</p>
          <p className="mt-4 inline-flex items-center gap-2 text-[0.95rem] text-ink-3"><Mic className="size-4" strokeWidth={1.5} />Sarvam · saaras:v4 · bulbul</p>
        </div>
        <div className="lg:col-span-6"><VoiceWave /></div>
      </div>
    </div>
  );
}
