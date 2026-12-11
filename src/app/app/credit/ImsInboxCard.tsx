"use client";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Check, Clock, X } from "lucide-react";
import { Chip } from "@/components/brand";
import { decide, imsAccept } from "@/app/app/actions";

export type ImsItem = {
  id: string;
  partyName: string;
  invoiceNo: string;
  invoiceDate: string;
  taxLabel: string;
  docType: string | null;
  filingStatus: "filed" | "not_filed" | "not_checked";
  imsStatus: "PENDING_ACTION" | "ACCEPTED" | "REJECTED" | "PENDING" | "DEEMED_ACCEPTED";
  decision: "accept" | "reject" | "wait" | null;
};

const TONE: Record<ImsItem["imsStatus"], "safe" | "risk" | "amber" | "ink" | "blue"> = {
  ACCEPTED: "safe",
  DEEMED_ACCEPTED: "blue",
  REJECTED: "risk",
  PENDING: "amber",
  PENDING_ACTION: "ink",
};

/**
 * Interactive 2026 GST Invoice Management System (IMS) Inbox.
 * Purchase ITC only flows into GSTR-2B Safe Credit when accepted + supplier-filed.
 */
export function ImsInboxCard({ items }: { items: ImsItem[] }) {
  const t = useTranslations("app");
  const [pending, start] = useTransition();
  if (!items.length) return null;

  const act = (item: ImsItem, action: "accept" | "reject" | "wait") => {
    start(async () => {
      if (action === "accept" && item.docType === "CREDIT_NOTE") {
        await imsAccept(item.id, "FULL");
      } else {
        await decide(item.id, action);
      }
      toast.success(
        action === "accept"
          ? t("ims_toast_accept", { invoiceNo: item.invoiceNo })
          : action === "reject"
            ? t("ims_toast_reject", { invoiceNo: item.invoiceNo })
            : t("ims_toast_pending", { invoiceNo: item.invoiceNo }),
      );
    });
  };

  return (
    <section className="min-w-0 overflow-hidden rounded-[20px] bg-card ring-1 ring-line">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ground px-5 py-3.5">
        <div>
          <h2 className="text-[1.02rem] font-semibold">{t("ims_title_card")}</h2>
          <p className="text-[0.84rem] text-ink-2">{t("ims_sub_card")}</p>
        </div>
        <Chip tone="blue">{t("ims_bills_count", { count: items.length })}</Chip>
      </div>
      <ul className="divide-y divide-line">
        {items.map((item) => {
          const isAcc = item.decision === "accept" || item.imsStatus === "ACCEPTED";
          const isRej = item.decision === "reject" || item.imsStatus === "REJECTED";
          const isPend = item.decision === "wait" || item.imsStatus === "PENDING";
          const chipTone = item.imsStatus === "ACCEPTED" && item.filingStatus === "not_filed" ? "amber" : TONE[item.imsStatus];
          const chipLabel = item.imsStatus === "ACCEPTED" && item.filingStatus === "not_filed"
            ? t("ims_lbl_ACCEPTED_unfiled")
            : t(`ims_lbl_${item.imsStatus}`);
          return (
            <li key={item.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-medium">{item.partyName}</span>
                  <Chip tone={chipTone}>{chipLabel}</Chip>
                </div>
                <div className="mt-0.5 text-[0.84rem] text-ink-3">
                  <span className="mono">{item.invoiceNo}</span> · {item.invoiceDate} · GST{" "}
                  <b className="font-semibold text-ink">{item.taxLabel}</b>
                  {item.filingStatus === "not_filed" ? ` · ${t("ims_not_in_gstr1")}` : ""}
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act(item, "accept")}
                  className={`press inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[0.82rem] font-medium transition-colors ${
                    isAcc ? "bg-safe text-white" : "bg-ground text-ink ring-1 ring-line hover:bg-safe-soft"
                  }`}
                >
                  <Check className="size-3.5" />{t("ims_btn_accept")}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act(item, "reject")}
                  className={`press inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[0.82rem] font-medium transition-colors ${
                    isRej ? "bg-risk text-white" : "bg-ground text-ink ring-1 ring-line hover:bg-risk-soft"
                  }`}
                >
                  <X className="size-3.5" />{t("ims_btn_reject")}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act(item, "wait")}
                  className={`press inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[0.82rem] font-medium transition-colors ${
                    isPend ? "bg-amber text-white" : "bg-ground text-ink ring-1 ring-line hover:bg-amber-soft"
                  }`}
                >
                  <Clock className="size-3.5" />{t("ims_btn_pending")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
