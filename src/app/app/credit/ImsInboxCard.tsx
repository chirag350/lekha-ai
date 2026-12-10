"use client";
import { useTransition } from "react";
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

const LABEL: Record<ImsItem["imsStatus"], string> = {
  ACCEPTED: "Accepted (in Safe ITC)",
  DEEMED_ACCEPTED: "Auto-accepted",
  REJECTED: "Rejected (GSTR-1A sent back)",
  PENDING: "Pending (goods in transit)",
  PENDING_ACTION: "Needs your IMS tap",
};

/**
 * Interactive 2026 GST Invoice Management System (IMS) Inbox.
 * Purchase ITC only flows into GSTR-2B Safe Credit when accepted + supplier-filed.
 */
export function ImsInboxCard({ items }: { items: ImsItem[] }) {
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
          ? `${item.invoiceNo}: Accepted in 2026 IMS`
          : action === "reject"
            ? `${item.invoiceNo}: Rejected — mismatch flagged for supplier GSTR-1A`
            : `${item.invoiceNo}: Marked Pending (kept out of this month's ITC)`,
      );
    });
  };

  return (
    <section className="min-w-0 overflow-hidden rounded-[20px] bg-card ring-1 ring-line">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ground px-5 py-3.5">
        <div>
          <h2 className="text-[1.02rem] font-semibold">2026 GST IMS Inbox · Accept, Reject, or Park</h2>
          <p className="text-[0.84rem] text-ink-2">
            Supplier bills only count in your monthly Safe ITC after IMS Accept. Reject flags mismatches back for GSTR-1A correction; Pending pauses goods still in transit.
          </p>
        </div>
        <Chip tone="blue">{items.length} bills</Chip>
      </div>
      <ul className="divide-y divide-line">
        {items.map((item) => {
          const isAcc = item.decision === "accept" || item.imsStatus === "ACCEPTED";
          const isRej = item.decision === "reject" || item.imsStatus === "REJECTED";
          const isPend = item.decision === "wait" || item.imsStatus === "PENDING";
          return (
            <li key={item.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-medium">{item.partyName}</span>
                  <Chip tone={TONE[item.imsStatus]}>{LABEL[item.imsStatus]}</Chip>
                </div>
                <div className="mt-0.5 text-[0.84rem] text-ink-3">
                  <span className="mono">{item.invoiceNo}</span> · {item.invoiceDate} · GST{" "}
                  <b className="font-semibold text-ink">{item.taxLabel}</b>
                  {item.filingStatus === "not_filed" ? " · Supplier not in GSTR-1 yet" : ""}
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
                  <Check className="size-3.5" />Accept
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act(item, "reject")}
                  className={`press inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[0.82rem] font-medium transition-colors ${
                    isRej ? "bg-risk text-white" : "bg-ground text-ink ring-1 ring-line hover:bg-risk-soft"
                  }`}
                >
                  <X className="size-3.5" />Reject
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act(item, "wait")}
                  className={`press inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[0.82rem] font-medium transition-colors ${
                    isPend ? "bg-amber text-white" : "bg-ground text-ink ring-1 ring-line hover:bg-amber-soft"
                  }`}
                >
                  <Clock className="size-3.5" />Pending
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
