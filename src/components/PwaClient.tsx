"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X } from "lucide-react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const DISMISS = "lekha-install-dismissed";

/** Registers the service worker and offers "Install app" when the browser says Lekha is installable. */
export function PwaClient() {
  const pathname = usePathname();
  const [evt, setEvt] = useState<InstallEvent | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
      else {
        // In dev, a worker left over from a production run serves stale /_next/static chunks and the page reloads
        // forever. Remove it (and its cache) once, then reload a single time to get the dev chunks.
        navigator.serviceWorker.getRegistrations().then(async (regs) => {
          if (!regs.length) return;
          await Promise.all(regs.map((r) => r.unregister()));
          if ("caches" in window) await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
          if (navigator.serviceWorker.controller) location.reload();
        }).catch(() => {});
      }
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      try { if (localStorage.getItem(DISMISS)) return; } catch {}
      setEvt(e as InstallEvent);
    };
    const onInstalled = () => setEvt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (!evt || pathname !== "/") return null;
  const close = () => { try { localStorage.setItem(DISMISS, "1"); } catch {} setEvt(null); };
  return (
    <div role="dialog" aria-label="Install Lekha" className="fixed inset-x-3 bottom-24 z-40 mx-auto flex max-w-sm items-center gap-3 rounded-2xl bg-band p-3 pl-4 text-band-ink shadow-lg md:inset-x-auto md:right-5 md:bottom-5 md:mx-0">
      <span className="flex-1 text-[0.95rem] leading-snug">Add Lekha to your home screen.</span>
      <button type="button" onClick={async () => { await evt.prompt(); await evt.userChoice.catch(() => {}); setEvt(null); }}
        className="inline-flex items-center gap-1.5 rounded-full bg-mark px-4 py-2 text-[0.9rem] font-semibold text-ink">
        <Download className="size-4" aria-hidden="true" />Install
      </button>
      <button type="button" onClick={close} aria-label="Dismiss" className="rounded-full p-2 text-band-ink/70"><X className="size-4" aria-hidden="true" /></button>
    </div>
  );
}
