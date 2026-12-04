"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Camera, CloudOff, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { enqueue, flush, queued } from "@/lib/offline-queue";

const send = (fd: FormData) => fetch("/api/chat", { method: "POST", body: fd });
const ACCEPT = "image/*,application/pdf,.json";

/**
 * Bills sent from the web go through the same engine as WhatsApp; Lekha's questions appear in Ask Lekha.
 * Offline (or if the network drops mid-upload), files wait in this browser and go as soon as it's back.
 */
function useBillUpload() {
  const t = useTranslations("app");
  const locale = useLocale();
  const router = useRouter();
  const [busy, setBusy] = useState(0);
  const [waiting, setWaiting] = useState(0);

  const refreshWaiting = useCallback(async () => setWaiting((await queued()).length), []);
  const sendWaiting = useCallback(async () => {
    if (!navigator.onLine) return;
    const n = await flush(send);
    await refreshWaiting();
    if (n) { toast.success(t("offline_sent", { count: n })); window.dispatchEvent(new Event("lekha:ask")); setTimeout(() => router.refresh(), 4000); }
  }, [refreshWaiting, router, t]);

  useEffect(() => {
    // Read the browser's queue once on load, then send whenever the connection comes back.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshWaiting().then(sendWaiting);
    window.addEventListener("online", sendWaiting);
    return () => window.removeEventListener("online", sendWaiting);
  }, [refreshWaiting, sendWaiting]);

  const upload = async (files: FileList | File[]) => {
    const list = [...files].filter((f) => /^(image\/|application\/pdf)/.test(f.type) || f.name.endsWith(".json"));
    if (!list.length) return;
    setBusy((b) => b + list.length);
    window.dispatchEvent(new Event("lekha:ask"));
    let saved = 0;
    for (const f of list) {
      const fd = new FormData(); fd.set("file", f); fd.set("lang", locale);
      const r = navigator.onLine ? await send(fd).catch(() => null) : null;
      if (!r) { if (await enqueue(f, locale)) saved++; else toast.error(t("drop")); }
      else if (!r.ok) toast.error(t("drop"));
      setBusy((b) => b - 1);
    }
    if (saved) { toast.info(t("offline_saved", { count: saved })); await refreshWaiting(); }
    setTimeout(() => router.refresh(), 4000);
  };
  return { upload, busy, waiting, t };
}

function Waiting({ count, t }: { count: number; t: ReturnType<typeof useTranslations> }) {
  if (!count) return null;
  return (
    <p className="flex items-center gap-2 rounded-xl bg-amber-soft px-4 py-2.5 text-[0.92rem]" role="status">
      <CloudOff className="size-4 shrink-0 text-amber" />{t("offline_waiting", { count })}
    </p>
  );
}

/** The big drop area: drag files in, or tap to pick. */
export function DropZone({ compact = false }: { compact?: boolean }) {
  const { upload, busy, waiting, t } = useBillUpload();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div className="space-y-2">
      <button type="button" onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-[20px] border-2 border-dashed px-6 text-center transition-colors duration-150 ${compact ? "min-h-36 py-6" : "min-h-48 py-8"} ${over ? "border-ink bg-mark-soft" : "border-line-strong bg-card hover:border-ink-3 hover:bg-ground"}`}>
        <span className="grid size-12 place-items-center rounded-full bg-mark text-ink">{busy ? <Loader2 className="size-6 animate-spin" /> : <UploadCloud className="size-6" strokeWidth={1.75} />}</span>
        <span className="text-[1.05rem] font-semibold">{busy ? t("uploading") : t("drop")}</span>
        <span className="text-[0.9rem] text-ink-3">{t("drop_hint")}</span>
        <input ref={input} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => e.target.files && upload(e.target.files)} />
      </button>
      <Waiting count={waiting} t={t} />
    </div>
  );
}

/** One button that opens the camera or file picker and sends the bill. */
export function SendBillButton({ className = "", label, labelClassName = "", tour }: { className?: string; label?: string; labelClassName?: string; tour?: string }) {
  const { upload, busy, t } = useBillUpload();
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" onClick={() => input.current?.click()} disabled={busy > 0} data-tour={tour} title={label ?? t("send_bill")}
        className={`press inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-band px-5 text-[1rem] font-medium text-band-ink hover:bg-band-2 disabled:opacity-70 ${className}`}>
        {busy ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" strokeWidth={1.75} />}
        <span className={labelClassName}>{busy ? t("uploading") : label ?? t("send_bill")}</span>
      </button>
      <input ref={input} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ""; }} />
    </>
  );
}
