"use client";
import { useId, useOptimistic, useTransition } from "react";
import { motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { setLanguage } from "@/app/actions";
import type { Locale } from "@/i18n/request";

const LANGS: { id: Locale; label: string; full: string }[] = [
  { id: "en", label: "EN", full: "English" },
  { id: "hi", label: "हिं", full: "हिन्दी" },
  { id: "kn", label: "ಕನ್ನ", full: "ಕನ್ನಡ" },
];

/**
 * Language tabs. The pill slides to the tapped language at once (feedback), while the page
 * re-renders in that language in the background.
 */
export function LangSwitch({ tone = "light" }: { tone?: "light" | "band" }) {
  // Each switch gets its own pill: the app renders two (sidebar + mobile header); a shared layoutId made the pill jump to the hidden one.
  const pillId = useId();
  const locale = useLocale() as Locale;
  const t = useTranslations("nav");
  const router = useRouter();
  const [, start] = useTransition();
  const [shown, setShown] = useOptimistic(locale);
  return (
    <div role="radiogroup" aria-label={t("lang")} className={`relative inline-flex rounded-full p-0.5 ${tone === "band" ? "bg-white/10" : "bg-card ring-1 ring-line"}`}>
      {LANGS.map((l) => {
        const on = l.id === shown;
        return (
          <button key={l.id} role="radio" aria-checked={on} aria-label={l.full} lang={l.id}
            onClick={() => start(async () => { setShown(l.id); await setLanguage(l.id); router.refresh(); })}
            className={`relative min-h-9 min-w-10 rounded-full px-2.5 text-sm min-[360px]:min-w-11 min-[360px]:px-3 font-medium transition-colors duration-150 ${
              on ? (tone === "band" ? "text-band" : "text-band-ink") : (tone === "band" ? "text-band-ink/80 hover:text-band-ink" : "text-ink-2 hover:text-ink")}`}>
            {on && (
              <motion.span layoutId={pillId} aria-hidden="true"
                className={`absolute inset-0 rounded-full ${tone === "band" ? "bg-band-ink" : "bg-band shadow-sm"}`}
                transition={{ type: "spring", duration: 0.3, bounce: 0 }} />
            )}
            <span className="relative">{l.label}</span>
          </button>
        );
      })}
    </div>
  );
}
