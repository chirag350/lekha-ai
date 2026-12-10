"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { KeyRound, RotateCcw } from "lucide-react";
import { TourButton } from "@/components/Tour";

/** A slim strip on the labelled demo: what this is, the demo PIN, the tour and a reset. */
export function DemoBanner({ kind }: { kind: "owner" | "ca" }) {
  const t = useTranslations("app");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2 text-[0.88rem] sm:px-8 ${kind === "ca" ? "border-[#C7D7F5] bg-[#E8F0FE]" : "border-line bg-mark-soft"}`}>
      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.75rem] font-medium ${kind === "ca" ? "bg-[#1D4ED8] text-white" : "bg-ink text-band-ink"}`}>{t("demo_chip")}</span>
      <span className="hidden min-w-0 flex-1 truncate text-ink-2 md:block">{t("demo_short")}</span>
      {kind === "owner" && <span className="inline-flex shrink-0 items-center gap-1.5 font-medium"><KeyRound className="size-3.5" strokeWidth={2} />{t("demo_pin", { pin: "1234" })}</span>}
      <span className="ml-auto flex shrink-0 items-center gap-2">
        <TourButton auto />
        <button disabled={busy} onClick={async () => { setBusy(true); await fetch("/api/demo/reset", { method: "POST" }); router.refresh(); setBusy(false); }}
          className="press inline-flex min-h-8 items-center gap-1.5 rounded-full bg-card px-3 font-medium ring-1 ring-line-strong hover:ring-ink-3 disabled:opacity-50">
          <RotateCcw className={`size-3.5 ${busy ? "animate-spin" : ""}`} strokeWidth={2} />{t("reset")}
        </button>
      </span>
    </div>
  );
}
