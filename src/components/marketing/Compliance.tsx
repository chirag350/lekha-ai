import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRight, BookOpenCheck, Mail } from "lucide-react";
import { Chip, LogoMark } from "@/components/brand";
import { env } from "@/lib/env";
import { Notice } from "./AskNotice";
import { Tray } from "./Tile";

/**
 * Compliance beyond GST, on the landing page: the dated list on the left, a forwarded mail being read on the right.
 * Sample content, the same shape as /app/compliance.
 */
export async function Compliance() {
  const [t, locale] = await Promise.all([getTranslations("land_cmp"), getLocale()]);
  const [local, domain] = env.INBOX_ADDRESS.split("@");
  const sampleInbox = `${local}+annapoorna@${domain}`;
  const rows = [
    { k: "r1", tone: "risk", when: "w1" },
    { k: "r2", tone: "amber", when: "w2" },
    { k: "r3", tone: "amber", when: "w3" },
    { k: "r4", tone: "ink", when: "w4" },
    { k: "r5", tone: "safe", when: "w5" },
  ] as const;
  const areas = ["a_gst", "a_it", "a_tds", "a_pf", "a_pt", "a_fssai", "a_roc", "a_trade", "a_lic"] as const;
  return (
    <section id="compliance" className="mx-auto max-w-7xl px-4 pb-12 pt-3 sm:px-6 sm:pb-14 sm:pt-4" aria-labelledby="compliance-title">
      <div className="grid gap-3 border-t border-line pt-6 lg:grid-cols-12 lg:items-end">
        <h2 id="compliance-title" className="display text-[clamp(2rem,4.3vw,3.2rem)] lg:col-span-7">{t("title")}</h2>
        <p className="text-[1.08rem] leading-relaxed text-ink-2 lg:col-span-5">{t("sub")}</p>
      </div>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label={t("areas")}>
        {areas.map((a) => <li key={a} className="rounded-full bg-card px-3.5 py-1.5 text-[0.92rem] font-medium text-ink-2 ring-1 ring-line">{t(a)}</li>)}
      </ul>

      <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-start [&>*]:min-w-0">
        <div className="flex flex-col rounded-[24px] bg-card p-5 ring-1 ring-line sm:p-7 lg:col-span-7">
          <h3 className="text-[1.4rem] font-semibold leading-tight tracking-[-0.02em]">{t("list_title")}</h3>
          {locale === "en" && (
            <Image
              src="/marketing/canteen-calendar.webp"
              alt={t("calendar_alt")}
              width={1117}
              height={969}
              unoptimized
              className="mt-4 hidden h-auto w-full rounded-xl sm:block"
            />
          )}
          <Tray className={`mt-4 bg-card ${locale === "en" ? "sm:hidden" : ""}`}>
            <ul className="divide-y divide-line">
              {rows.map((r) => (
                <li key={r.k} className="flex items-center gap-3 px-4 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className={`text-[1rem] font-medium ${r.tone === "safe" ? "text-ink-3 line-through decoration-ink-3/40" : ""}`}>{t(r.k)}</p>
                    <p className="mt-0.5 text-[0.85rem] text-ink-3">{t(`${r.k}_why`)}</p>
                  </div>
                  <Chip tone={r.tone}>{t(r.when)}</Chip>
                </li>
              ))}
            </ul>
          </Tray>
          <p className="mt-4 inline-flex items-start gap-2 text-[0.88rem] text-ink-3"><BookOpenCheck className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />{t("source")}</p>
          <a href="/demo?as=canteen" className="draw mt-2 inline-flex min-h-11 w-fit items-center gap-2 font-semibold">{t("cta")}<ArrowRight className="size-4" /></a>
        </div>

        <div className="grid content-start gap-3 lg:col-span-5">
          <div className="band flex flex-col rounded-[24px] p-5 sm:p-7">
            <h3 className="text-[1.4rem] font-semibold leading-tight tracking-[-0.02em] text-white">{t("mail_title")}</h3>
            <p className="mt-2 text-[0.98rem] leading-relaxed text-band-ink/80">{t("mail_sub")}</p>
            <p className="mono mt-5 w-fit rounded-lg bg-black/35 px-3 py-2 text-[0.95rem] text-mark">{sampleInbox}</p>
            <div className="mt-5 space-y-3">
              <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/12">
                <p className="flex items-center gap-2 text-[0.85rem] text-band-ink/65"><Mail className="size-4" strokeWidth={1.75} />{t("mail_from")}</p>
                <p className="mt-1 text-[0.98rem] font-medium text-white">{t("mail_subject")}</p>
              </div>
              <div className="flex gap-3 rounded-2xl bg-card p-4 text-ink">
                <LogoMark size={26} className="shrink-0" />
                <div className="min-w-0">
                  <p className="text-[1rem] font-semibold">{t("mail_read")}</p>
                  <p className="mt-1 text-[0.92rem] text-ink-2">{t("mail_what")}</p>
                  <div className="mt-2.5 flex flex-wrap gap-2"><Chip tone="risk">{t("mail_due")}</Chip><Chip tone="ink">{t("mail_added")}</Chip></div>
                  <p className="mono mt-2.5 inline-block rounded-md bg-ground-2 px-2 py-0.5 text-[0.74rem] text-ink-3">{t("mail_cite")}</p>
                </div>
              </div>
            </div>
            <p className="mt-4 text-[0.85rem] text-band-ink/65">{t("mail_privacy", { address: sampleInbox })}</p>
          </div>
          <Notice />
        </div>
      </div>
    </section>
  );
}
