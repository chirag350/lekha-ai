"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Sparkles, X } from "lucide-react";
import { Chat } from "@/components/chat/Chat";

/** The same Lekha as on WhatsApp, in a side drawer. Other parts of the app open it with the "lekha:ask" event. */
export function AskDrawer({ label, variant }: { label: string; variant: "side" | "fab" }) {
  const t = useTranslations("app");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener("lekha:ask", on);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("lekha:ask", on); window.removeEventListener("keydown", esc); };
  }, []);
  return (
    <>
      {variant === "side" ? (
        <button onClick={() => setOpen(true)} className="press flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue px-4 font-medium text-white hover:bg-blue-2"><Sparkles className="size-[18px]" strokeWidth={1.75} />{label}</button>
      ) : (
        <button onClick={() => setOpen(true)} aria-label={label} className="press fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 inline-flex h-12 items-center gap-2 rounded-2xl bg-blue hover:bg-blue-2 pl-4 pr-5 font-medium text-white shadow-[var(--shadow-lg)]"><Sparkles className="size-5" strokeWidth={1.75} />{label}</button>
      )}
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: "easeOut" }} onClick={() => setOpen(false)} />
            <motion.aside role="dialog" aria-modal="true" aria-label={t("ask_title")}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-ground p-3 shadow-[var(--shadow-lg)] sm:p-4"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", duration: 0.45, bounce: 0 }}>
              <div className="mb-3 flex items-start justify-between gap-3 px-1">
                <div><h2 className="headline text-[1.4rem]">{t("ask_title")}</h2><p className="text-[0.9rem] text-ink-2">{t("ask_hint")}</p></div>
                <button onClick={() => setOpen(false)} aria-label={t("close")} className="grid size-11 shrink-0 place-items-center rounded-xl transition-colors duration-150 hover:bg-ground-2"><X className="size-5" /></button>
              </div>
              <Chat samples={false} height="flex-1 min-h-0" />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
