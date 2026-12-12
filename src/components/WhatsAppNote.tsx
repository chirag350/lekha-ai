import { getTranslations } from "next-intl/server";
import { ChevronRight, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand";

/**
 * Calm 2-line WhatsApp status note + native popover with expandable Meta verification details.
 * `circle` sits beside the main button; `link` is a subtle text link. Render each `id` once per page.
 */
export async function WhatsAppWhy({ id = "wa-why", trigger = "circle", className = "" }: { id?: string; trigger?: "circle" | "link"; className?: string }) {
  const t = await getTranslations("wa_note");
  const th = await getTranslations("hero");
  return (
    <>
      {trigger === "circle" ? (
        <button type="button" popoverTarget={id} aria-label={th("why_wa")} title={th("why_wa")}
          className={`press relative grid size-13 shrink-0 place-items-center rounded-full bg-card text-wa ring-1 ring-line-strong hover:ring-wa ${className}`}>
          <WhatsAppIcon className="size-6" />
          <span className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full bg-amber-bright ring-2 ring-ground" aria-hidden="true" />
        </button>
      ) : (
        <button type="button" popoverTarget={id}
          className={`draw inline-flex w-fit items-center gap-2 text-[0.9rem] font-medium text-ink-2 hover:text-ink ${className}`}>
          <WhatsAppIcon className="size-4 shrink-0 text-wa" />{th("why_wa")}
        </button>
      )}
      <div id={id} popover="auto" role="dialog" aria-labelledby={`${id}-title`}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-[20px] bg-card p-5 text-ink shadow-[var(--shadow-lg)] ring-1 ring-line backdrop:bg-ink/30">
        <div className="flex items-center gap-2.5">
          <WhatsAppIcon className="size-5 text-wa" />
          <h2 id={`${id}-title`} className="flex-1 text-[1.08rem] font-semibold">{t("title")}</h2>
          <button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="Close"
            className="grid size-9 place-items-center rounded-full text-ink-3 hover:bg-ground-2 hover:text-ink"><X className="size-4" /></button>
        </div>
        <p className="mt-2 text-[0.94rem] leading-snug text-ink-2">{t("lead")}</p>
        <p className="mt-1.5 text-[0.94rem] font-medium text-ink">{t("end")}</p>
        <details className="group mt-3 border-t border-line pt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[0.84rem] font-medium text-ink-3 hover:text-ink [&::-webkit-details-marker]:hidden">
            {t("details_label")}
            <ChevronRight className="size-3.5 transition-transform duration-150 group-open:rotate-90" />
          </summary>
          <p className="mt-2 text-[0.83rem] leading-relaxed text-ink-2">{t("details_body")}</p>
        </details>
      </div>
    </>
  );
}
