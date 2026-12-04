import { getTranslations } from "next-intl/server";
import { X } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand";

/**
 * "WhatsApp is built, waiting on Meta" (docs/judge-access.md): a trigger plus a native popover, no client JS.
 * `circle` sits beside the main button; `link` is a small text link. Render each `id` once per page.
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
          className={`draw inline-flex w-fit items-center gap-2 text-[0.92rem] font-medium text-ink-2 hover:text-ink ${className}`}>
          <WhatsAppIcon className="size-4 text-wa" />{th("why_wa")}
        </button>
      )}
      <div id={id} popover="auto" role="dialog" aria-labelledby={`${id}-title`}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-[20px] bg-card p-5 text-ink shadow-[var(--shadow-lg)] ring-1 ring-line backdrop:bg-ink/30">
        <div className="flex items-center gap-2.5">
          <WhatsAppIcon className="size-5 text-wa" />
          <h2 id={`${id}-title`} className="flex-1 text-[1.1rem] font-semibold">{t("title")}</h2>
          <button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="Close"
            className="grid size-9 place-items-center rounded-full text-ink-3 hover:bg-ground-2 hover:text-ink"><X className="size-4" /></button>
        </div>
        <p className="mt-2 text-[0.95rem] text-ink-2">{t("lead")}</p>
        <ol className="mt-3 space-y-2 text-[0.92rem] text-ink-2">
          {(["r1", "r2", "r3"] as const).map((k, i) => (
            <li key={k} className="flex gap-2.5">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[0.72rem] font-semibold text-mark">{i + 1}</span>
              <span>{t(k)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 border-t border-line pt-3 text-[0.92rem] font-medium">{t("end")}</p>
      </div>
    </>
  );
}
