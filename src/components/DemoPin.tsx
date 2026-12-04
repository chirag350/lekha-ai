"use client";
import { useTranslations } from "next-intl";
import { KeyRound } from "lucide-react";

/** On demo data only: shows the demo PIN and fills it in with one tap, so nobody has to guess it. */
export function DemoPin({ pin, onFill, className = "" }: { pin: string; onFill: (pin: string) => void; className?: string }) {
  const t = useTranslations("app");
  return (
    <button type="button" onClick={() => onFill(pin)}
      className={`press inline-flex min-h-9 items-center gap-2 rounded-full bg-mark-soft px-3.5 text-[0.88rem] font-medium text-ink ring-1 ring-[#f0dc8a] hover:bg-mark ${className}`}>
      <KeyRound className="size-4" strokeWidth={2} />
      <span>{t("demo_pin", { pin })}</span>
      <span className="text-ink-2">· {t("fill")}</span>
    </button>
  );
}
