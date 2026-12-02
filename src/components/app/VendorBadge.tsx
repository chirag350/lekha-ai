import { getTranslations } from "next-intl/server";
import { Chip } from "@/components/brand";
import type { VendorScore } from "@/lib/vendors";

const TONE = { GREEN: "safe", AMBER: "amber", RED: "risk", INSUFFICIENT_DATA: "ink" } as const;

/** Supplier's filing record: level, a factual breakdown and where it comes from. */
export async function VendorBadge({ v, compact = false }: { v: VendorScore; compact?: boolean }) {
  const t = await getTranslations("app");
  return (
    <div className={compact ? "text-right" : "space-y-1"}>
      <Chip tone={TONE[v.level]}>{t(`vendor_${v.level}`)}</Chip>
      <p className="text-[0.82rem] text-ink-3">
        {v.level === "INSUFFICIENT_DATA" ? t("vendor_insufficient", { total: v.total }) : t("vendor_breakdown", { onTime: v.onTime, total: v.total, late: v.late, missing: v.missing })}
        {!compact && <> · {t(`vendor_src_${v.source}`)}</>}
      </p>
    </div>
  );
}
