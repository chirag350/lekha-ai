"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { ArrowRight, X } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { Chat } from "@/components/chat/Chat";

const openAsk = () => window.dispatchEvent(new Event("lekha:ask"));

/** The sidebar card that opens Ask Lekha. Anything else can open it with the "lekha:ask" event. */
export function AskCard({ title, sub }: { title: string; sub: string }) {
  return (
    <button type="button" onClick={openAsk} data-tour="ask" title={title} className="press group flex w-full items-center gap-3 rounded-2xl bg-band p-3.5 text-left text-band-ink hover:bg-band-2 group-data-[collapsed=true]/sb:justify-center group-data-[collapsed=true]/sb:p-2.5">
      <LogoMark size={36} className="shrink-0" />
      <span className="min-w-0 flex-1 group-data-[collapsed=true]/sb:hidden"><span className="block font-semibold">{title}</span><span className="block text-[0.82rem] leading-snug text-band-ink/65">{sub}</span></span>
      <ArrowRight className="size-4 shrink-0 text-mark transition-transform duration-150 group-hover:translate-x-0.5 group-data-[collapsed=true]/sb:hidden" />
    </button>
  );
}

/** Ask Lekha: the same Lekha as on WhatsApp, in a side panel (full screen on phones). */
export function AskDrawer() {
  const t = useTranslations("app");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener("lekha:ask", on);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("lekha:ask", on); window.removeEventListener("keydown", esc); };
  }, []);
  const suggestions: { label: string; text?: string }[] = [
    ...(["ask_s1", "ask_s2", "ask_s3"] as const).map((k) => ({ label: t(k) })),
    { label: t("ask_s4l"), text: t("ask_s4") },
  ];
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: "easeOut" }} onClick={() => setOpen(false)} />
          <motion.aside role="dialog" aria-modal="true" aria-label={t("ask_title")}
            className="fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-card shadow-[var(--shadow-lg)] sm:inset-y-3 sm:right-3 sm:max-w-[30rem] sm:rounded-[24px] sm:ring-1 sm:ring-line"
            initial={{ x: "105%" }} animate={{ x: 0 }} exit={{ x: "105%" }} transition={{ type: "spring", duration: 0.45, bounce: 0 }}>
            <div className="flex items-center gap-3 border-b border-line px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
              <LogoMark size={36} />
              <div className="min-w-0 flex-1 leading-tight">
                <h2 className="text-[1.1rem] font-semibold">{t("ask_title")}</h2>
                <p className="truncate text-[0.82rem] text-ink-3">{t("ask_side_d")}</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label={t("close")} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[0.9rem] font-medium text-ink-2 ring-1 ring-line transition-colors duration-150 hover:bg-ground hover:text-ink">
                <X className="size-4" />{t("close")}
              </button>
            </div>
            <Chat variant="panel" samples={false} height="flex-1 min-h-0" intro={t("ask_empty")} suggestions={suggestions} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/** A plain "Ask Lekha" button for page headers. */
export function AskButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={openAsk} className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-card px-5 text-[1rem] font-medium text-ink ring-1 ring-line-strong hover:ring-ink-3">
      <LogoMark size={22} />{label}
    </button>
  );
}
