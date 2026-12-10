"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Download, FileJson, Loader2 } from "lucide-react";
import { fetchGstr2b, uploadGstr2b } from "@/app/app/actions";
import { btn } from "@/components/app/ui";
import { Chip } from "@/components/brand";

export function Upload2b({ period, month, isDemo, canFetch }: { period: string; month: string; isDemo: boolean; canFetch: boolean }) {
  const t = useTranslations("app");
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"fetch" | "upload" | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  async function fetchStatement() {
    setBusy("fetch");
    setMessage(null);
    try {
      const result = await fetchGstr2b(period);
      if (result.ok) {
        const { matched, missing } = result;
        setMessage({ text: result.simulated
          ? t("g2b_demo_done", { matched, missing })
          : t("g2b_done", { entries: result.entries, matched, missing }) });
      } else {
        setMessage({ text: t(result.error === "no_demo_data" ? "g2b_no_demo" : "g2b_fetch_error"), error: true });
      }
    } catch {
      setMessage({ text: t("g2b_fetch_error"), error: true });
    } finally {
      setBusy(null);
    }
  }

  async function upload(file: File) {
    setBusy("upload");
    setMessage(null);
    try {
      const form = new FormData();
      form.set("file", file);
      const result = await uploadGstr2b(form);
      setMessage("ok" in result
        ? { text: t("g2b_done", { entries: result.entries, matched: result.matched, missing: result.missing }) }
        : { text: t("g2b_bad_file"), error: true });
    } catch {
      setMessage({ text: t("g2b_upload_error"), error: true });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4 p-5">
      {canFetch && (
        <div className="space-y-3">
          {isDemo && <Chip tone="amber">{t("g2b_simulated")}</Chip>}
          <p className="text-sm text-ink-2">{t(isDemo ? "g2b_demo_help" : "g2b_fetch_help", { month })}</p>
          <button type="button" className={`${btn.ink} w-full`} disabled={!!busy} onClick={fetchStatement}>
            {busy === "fetch" ? <Loader2 className="size-4 shrink-0 animate-spin" /> : <Download className="size-4 shrink-0" />}
            {t(busy === "fetch" ? "g2b_fetching" : isDemo ? "g2b_fetch_demo" : "g2b_fetch")}
          </button>
        </div>
      )}
      {!canFetch && <p className="text-sm text-ink-2">{t("g2b_upload_help")}</p>}
      <button type="button" className={`${canFetch ? btn.ghost : btn.ink} w-full`} disabled={!!busy} onClick={() => ref.current?.click()}>
        {busy === "upload" ? <Loader2 className="size-4 shrink-0 animate-spin" /> : <FileJson className="size-4 shrink-0" />}
        {t(busy === "upload" ? "g2b_uploading" : "upload_2b")}
      </button>
      <input ref={ref} type="file" accept=".json,application/json" className="hidden" onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) void upload(file);
      }} />
      <div role="status" aria-atomic="true" className={message ? undefined : "sr-only"}>
        {message && (
          <p className={`rounded-xl px-3 py-2 text-sm ${message.error ? "bg-risk-soft text-risk" : "bg-safe-soft text-safe"}`}>
            {message.text}
          </p>
        )}
      </div>
      <details className="group border-t border-line pt-2">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium focus-visible:rounded-md [&::-webkit-details-marker]:hidden">
          {t("g2b_download_help")}
          <ChevronDown className="size-4 shrink-0 text-ink-3 group-open:rotate-180" />
        </summary>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-2">
          <li>{t.rich("g2b_sign_in", {
            portal: (text) => <a href="https://www.gst.gov.in/" target="_blank" rel="noreferrer" className="font-medium text-blue underline underline-offset-2">{text}</a>,
          })}</li>
          {(["g2b_step_dashboard", "g2b_step_period", "g2b_step_generate", "g2b_step_file"] as const).map((step) => <li key={step}>{t(step)}</li>)}
        </ol>
        <a href="https://tutorial.gst.gov.in/userguide/returns/Manual_gstr2b.htm" target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center text-sm text-blue underline underline-offset-2">
          {t("g2b_official_guide")}
        </a>
      </details>
    </div>
  );
}
