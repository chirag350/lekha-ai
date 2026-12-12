import { getTranslations } from "next-intl/server";
import { BookOpenCheck, Check, Lock } from "lucide-react";
import { Reveal } from "./Reveal";
import { PinDemo } from "./PinDemo";
import { Chip, LogoMark } from "@/components/brand";
import { Tile, Tray } from "./Tile";
import { VoiceWave } from "./VoiceWave";

export async function Ask({ className = "" }: { className?: string }) {
  const t = await getTranslations("ask");
  return (
    <Tile title={t("title")} sub={t("sub")} className={className}>
      <Tray className="flex flex-col gap-3 p-4">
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
        <Reveal>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <span className="text-[0.95rem] font-semibold">{t("name")}</span>
            <Chip tone="risk">{t("days")}</Chip>
          </div>
          <p className="mono mt-1.5 inline-block rounded-md bg-ground-2 px-2 py-0.5 text-[0.74rem] text-ink-3">{t("cite")}</p>
          {/* 7 of 30 days left, drawn as a bar so the deadline reads at a glance. */}
          <div className="mt-3 flex gap-[3px]" aria-hidden="true">
            {Array.from({ length: 30 }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < 23 ? "bg-ink/15" : "bg-risk"}`} />)}
          </div>
          <ol className="mt-4 space-y-2.5">
            {(["s1", "s2", "s3"] as const).map((k, i) => (
              <li key={k} style={{ "--i": i } as React.CSSProperties} className="rv flex gap-2.5 text-[0.92rem] leading-snug">
                <span className="relative grid size-6 shrink-0 place-items-center">
                  <span className="kbd grid size-6 place-items-center rounded-full bg-ground-2 text-ink-2">{i + 1}</span>
                  <span style={{ "--i": i } as React.CSSProperties} className="rv-tick absolute inset-0 grid place-items-center rounded-full bg-safe text-white"><Check className="size-3.5" strokeWidth={3} /></span>
                </span>
                <span className="pt-0.5">{t(k)}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </Tray>
    </Tile>
  );
}

export async function Voice({ className = "" }: { className?: string }) {
  const t = await getTranslations("voice");
  return (
    <Tile title={t("title")} sub={t("sub")} className={className}>
      <VoiceWave label={t("heard")} />
    </Tile>
  );
}

/** The approval gate, shown as what the owner actually sees: four PIN dots and one button. */
export async function Approve({ className = "" }: { className?: string }) {
  const t = await getTranslations();
  return (
    <Tile title={t("hero.promise3")} sub={t("ret.approval_help")} className={className}>
      <PinDemo label={t("ret.approve")} done={t("app.approved")} />
      <p className="mt-3 inline-flex items-center gap-2 text-[0.85rem] text-ink-3"><Lock className="size-3.5" strokeWidth={1.75} />{t("app.pin_demo")}</p>
    </Tile>
  );
}
