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
    <div className="flex flex-wrap items-center gap-3 border-b border-line bg-paper-2 px-4 py-2 text-[0.875rem] sm:px-8">
      <span className="flex-1 text-ink-2">{t("demo_banner")}</span>
      <button disabled={busy} onClick={async () => { setBusy(true); await fetch("/api/demo/reset", { method: "POST" }); router.refresh(); setBusy(false); }}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-sheet px-3 font-medium ring-1 ring-line transition-colors duration-150 hover:ring-ink/30 disabled:opacity-50"><RotateCcw className={`size-4 ${busy ? "animate-spin" : ""}`} strokeWidth={1.5} />{t("reset")}</button>
    </div>
  );
}
