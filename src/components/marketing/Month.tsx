import { getTranslations } from "next-intl/server";
import { FileText, Play } from "lucide-react";
import { formatDuration, fullStoryMs, shopStoryMs } from "@/story/runtime";

/** Our field research first, followed by the dated demo chapters. */
const ROWS = [
  { k: "r2", d: null, ch: "talked" },
  { k: "r1", d: 6, ch: "hosur" },
  { k: "r3", d: 15, ch: "faded" },
  { k: "r4", d: 23, ch: "notice" },
  { k: "r5", d: 26, ch: "trucks" },
  { k: "r6", d: 30, ch: "cafe" },
] as const;

export async function Month() {
  const t = await getTranslations("month");
  const shop = formatDuration(shopStoryMs());
  const full = formatDuration(fullStoryMs());
  return (
    <section id="story" className="band py-12 sm:py-16" aria-labelledby="month-title">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <h2 id="month-title" className="display text-[clamp(2rem,4vw,3.2rem)]">{t("title")}</h2>
          <p className="mt-5 max-w-md text-[1.08rem] leading-relaxed text-band-ink/70">{t("sub")}</p>
          <a href="/story" className="press mt-5 inline-flex min-h-13 items-center gap-3 rounded-full bg-mark py-2 pl-2 pr-6 text-[1.05rem] font-semibold text-ink">
            <span className="grid size-9 place-items-center rounded-full bg-ink text-mark"><Play className="ml-0.5 size-4" fill="currentColor" /></span>{t("cta")}
          </a>
          <p className="mt-4 max-w-sm text-[0.92rem] text-band-ink/55">{t("cta_note", { shop, full })}</p>
          <a href="/story?read=1" className="draw mt-3 inline-flex items-center gap-2 text-[0.95rem] font-medium text-band-ink/85"><FileText className="size-4" strokeWidth={1.75} />{t("read")}</a>
        </div>

        <ol className="lg:col-span-7">
          {ROWS.map(({ k, d, ch }) => (
            <li key={k} className="border-t border-white/12 last:border-b">
              <a href={`/story#${ch}`} aria-label={`${d === null ? `${t("interview")}. ` : ""}${t(k)}. ${t("part")}`}
                className="group grid grid-cols-[3.25rem_1fr] items-baseline gap-x-4 gap-y-1 py-3.5 transition-colors duration-150 hover:bg-white/[0.04] sm:grid-cols-[3.5rem_1fr_auto] sm:px-3">
                {d === null ? (
                  <span className="row-span-2 break-words text-[0.75rem] font-medium text-band-ink/70">{t("interview")}</span>
                ) : (
                  <span className="amount row-span-2 text-[2.2rem] leading-none text-band-ink">{d}<span className="mt-1 block text-[0.75rem] font-medium tracking-normal text-band-ink/50">{t("nov")}</span></span>
                )}
                <span className="text-[1.1rem] font-medium leading-snug">{t(k)}</span>
                <span className="amount col-start-2 whitespace-nowrap text-[1.35rem] text-mark sm:col-start-3 sm:row-start-1 sm:text-right">{t(`${k}v`)}</span>
                <span className="col-start-2 text-[0.98rem] leading-snug text-band-ink/65">{t(`${k}d`)}</span>
                <span className="col-start-2 inline-flex items-center gap-1.5 text-[0.85rem] font-medium text-band-ink/45 transition-colors group-hover:text-mark sm:col-start-3 sm:row-start-2 sm:justify-self-end">
                  <Play className="size-3" fill="currentColor" />{t("part")}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
