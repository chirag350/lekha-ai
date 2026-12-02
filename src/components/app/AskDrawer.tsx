"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { MessageCircle, X } from "lucide-react";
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
        <button onClick={() => setOpen(true)} className="press flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-wa px-4 font-medium text-white transition-colors duration-150 hover:bg-wa-deep"><MessageCircle className="size-[18px]" strokeWidth={1.5} />{label}</button>
      ) : (
        <button onClick={() => setOpen(true)} aria-label={label} className="press fixed bottom-20 right-4 z-40 grid size-14 place-items-center rounded-full bg-wa text-white shadow-[var(--shadow-lg)]"><MessageCircle className="size-6" /></button>
      )}
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: "easeOut" }} onClick={() => setOpen(false)} />
            <motion.aside role="dialog" aria-modal="true" aria-label={t("ask_title")}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-paper p-3 shadow-[var(--shadow-lg)] sm:p-4"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", duration: 0.45, bounce: 0 }}>
              <div className="mb-3 flex items-start justify-between gap-3 px-1">
                <div><h2 className="headline text-[1.4rem]">{t("ask_title")}</h2><p className="text-[0.9rem] text-ink-2">{t("ask_hint")}</p></div>
                <button onClick={() => setOpen(false)} aria-label={t("close")} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-paper-2"><X className="size-5" /></button>
              </div>
              <Chat samples={false} height="flex-1 min-h-0" />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
