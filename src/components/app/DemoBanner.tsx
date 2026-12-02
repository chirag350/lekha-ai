"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";

export function DemoBanner() {
  const t = useTranslations("app");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-amber-bright/40 bg-amber-soft px-4 py-2 text-[0.875rem] sm:px-8">
      <span className="inline-flex flex-1 items-center gap-2 text-ink"><span className="size-1.5 shrink-0 rounded-full bg-amber-bright" />{t("demo_banner")}</span>
      <button disabled={busy} onClick={async () => { setBusy(true); await fetch("/api/demo/reset", { method: "POST" }); router.refresh(); setBusy(false); }}
        className="press inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-card px-3 font-medium hover:border-ink-3 disabled:opacity-50"><RotateCcw className={`size-4 ${busy ? "animate-spin" : ""}`} strokeWidth={1.5} />{t("reset")}</button>
    </div>
  );
}
