"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Check, Copy, Pencil, Send, Truck, Wallet, ShieldAlert } from "lucide-react";
import { Chip, SimBadge } from "@/components/brand";
import { Panel, btn } from "@/components/app/ui";
import {
  confirmBill, editBillManually, notABill, setKind, decide, markFiled, createEway, setEwayDistance, imsAccept, payBill, overrideBlockedAction,
  extendEwayAction, ewayDelivered,
} from "@/app/app/actions";

type Ims = "PENDING_ACTION" | "ACCEPTED" | "REJECTED" | "PENDING" | "DEEMED_ACCEPTED";
type EditableBill = {
  kind: "purchase" | "sale" | null; partyName: string; partyGstin: string;
  invoiceNo: string; invoiceDate: string; taxable: string; cgst: string; sgst: string; igst: string; total: string;
};
type Props = {
  id: string; status: string; kind: "purchase" | "sale" | null; needsKind: boolean; docType: string | null;
  lockedByReturn?: boolean; editable: EditableBill;
  filing: "filed" | "not_filed" | "not_checked" | null; rec: "accept" | "reject" | "wait" | null; decision: "accept" | "reject" | "wait" | null;
  ims: Ims | null; imsDate: string | null; reversal: string | null;
  reminder: string | null;
  blocked: { amount: string; cites: string; items: { text: string; cite: string; exception: string }[]; override: string | null } | null;
  payment: { status: "UNPAID" | "PART_PAID" | "PAID"; paid: string; deadline: string; daysLeft: number; overdue: boolean; reverse: string } | null;
  eway: {
    id: string; status: string; distance: number | null; vehicle: string | null; ref: string | null; until: string | null; stage: string | null;
    partB: boolean; exposure: { forward: string; absent: string; clerical: string } | null;
  } | null;
};

const IMS_TONE: Record<Ims, "safe" | "risk" | "amber" | "ink" | "blue"> = { ACCEPTED: "safe", DEEMED_ACCEPTED: "blue", REJECTED: "risk", PENDING: "amber", PENDING_ACTION: "ink" };

export function BillActions(p: Props) {
  const t = useTranslations("app");
  const [pending, start] = useTransition();
  const [km, setKm] = useState("");
  const [odc, setOdc] = useState(false);
  const [rev, setRev] = useState<"FULL" | "PARTIAL" | "NO_REVERSAL">("FULL");
  const [revAmt, setRevAmt] = useState("");
  const [paid, setPaid] = useState("");
  const [reason, setReason] = useState("");
  const [kmLeft, setKmLeft] = useState("");
  const [editing, setEditing] = useState(false);
  const run = (fn: () => Promise<unknown>) => start(async () => { await fn(); toast.success("✓"); });
  const ask = () => window.dispatchEvent(new Event("lekha:ask"));
  const isCN = p.docType === "CREDIT_NOTE";

  const manualEditor = p.status !== "not_a_bill" && (
    <Panel title={t("manual_edit_title")}>
      <div className="p-5">
        {p.lockedByReturn ? (
          <p className="text-[0.9rem] text-ink-2">{t("manual_edit_locked")}</p>
        ) : !editing ? (
          <div className="space-y-2">
            <button type="button" className={`${btn.ghost} w-full`} onClick={() => setEditing(true)}>
              <Pencil className="size-4" />{t("manual_edit_open")}
            </button>
            {p.status === "confirmed" && (
              <button type="button" className={`${btn.ghost} w-full text-ink-3`} disabled={pending} onClick={() => run(() => notABill(p.id))}>
                {t("not_bill")}
              </button>
            )}
          </div>
        ) : (
          <form className="space-y-3 text-[0.92rem]" action={(fd) => start(async () => {
            const r = await editBillManually(p.id, fd);
            if ("error" in r) toast.error(t(`manual_edit_err_${r.error}`));
            else { toast.success(t("manual_edit_saved")); setEditing(false); }
          })}>
            <div className="grid grid-cols-2 gap-2">
              <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">{t("kind")}</span>
                <select name="kind" defaultValue={p.editable.kind ?? "purchase"} className="h-10 w-full rounded-xl bg-ground px-3 ring-1 ring-line">
                  <option value="purchase">{t("kind_purchase")}</option>
                  <option value="sale">{t("kind_sale")}</option>
                </select>
              </label>
              <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">{t("date")}</span>
                <input name="invoiceDate" type="date" defaultValue={p.editable.invoiceDate} className="h-10 w-full rounded-xl bg-ground px-3 ring-1 ring-line" />
              </label>
            </div>
            <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">{t("party")}</span>
              <input name="partyName" defaultValue={p.editable.partyName} className="h-10 w-full rounded-xl bg-ground px-3 ring-1 ring-line" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">GSTIN</span>
                <input name="partyGstin" defaultValue={p.editable.partyGstin} maxLength={15} className="mono h-10 w-full rounded-xl bg-ground px-3 uppercase ring-1 ring-line" />
              </label>
              <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">{t("bill_no")}</span>
                <input name="invoiceNo" defaultValue={p.editable.invoiceNo} className="mono h-10 w-full rounded-xl bg-ground px-3 ring-1 ring-line" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">{t("taxable")}</span>
                <input name="taxable" defaultValue={p.editable.taxable} inputMode="decimal" className="tnum h-10 w-full rounded-xl bg-ground px-3 ring-1 ring-line" />
              </label>
              <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">{t("total")}</span>
                <input name="total" defaultValue={p.editable.total} inputMode="decimal" className="tnum h-10 w-full rounded-xl bg-ground px-3 ring-1 ring-line" />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">CGST</span>
                <input name="cgst" defaultValue={p.editable.cgst} inputMode="decimal" className="tnum h-10 w-full rounded-xl bg-ground px-3 ring-1 ring-line" />
              </label>
              <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">SGST</span>
                <input name="sgst" defaultValue={p.editable.sgst} inputMode="decimal" className="tnum h-10 w-full rounded-xl bg-ground px-3 ring-1 ring-line" />
              </label>
              <label className="block"><span className="mb-1 block text-[0.82rem] text-ink-3">IGST</span>
                <input name="igst" defaultValue={p.editable.igst} inputMode="decimal" className="tnum h-10 w-full rounded-xl bg-ground px-3 ring-1 ring-line" />
              </label>
            </div>
            {p.status !== "confirmed" && (
              <label className="flex items-center gap-2 text-[0.9rem]">
                <input type="checkbox" name="confirmNow" defaultChecked className="size-4 accent-[var(--safe)]" />
                {t("manual_edit_confirm")}
              </label>
            )}
            <div className="flex gap-2">
              <button className={`${btn.ink} flex-1`} disabled={pending}>{t("save")}</button>
              <button type="button" className={btn.ghost} onClick={() => setEditing(false)}>{t("cancel")}</button>
            </div>
          </form>
        )}
      </div>
    </Panel>
  );

  if (p.status !== "confirmed") {
    return (
      <>
        <Panel title={t(`st_${p.status}`)}>
          <div className="space-y-3 p-5">
            {p.needsKind && (
              <div className="grid grid-cols-2 gap-2">
                <button className={btn.ghost} disabled={pending} onClick={() => run(() => setKind(p.id, "p"))}>{t("kind_purchase")}</button>
                <button className={btn.ghost} disabled={pending} onClick={() => run(() => setKind(p.id, "s"))}>{t("kind_sale")}</button>
              </div>
            )}
            {p.status === "needs_confirm" && <button className={`${btn.leaf} w-full`} disabled={pending} onClick={() => run(() => confirmBill(p.id))}><Check className="size-4" />{t("confirm")}</button>}
            {p.status === "needs_info" && <button className={`${btn.ink} w-full`} onClick={ask}>{t("ask")}</button>}
            <button className={`${btn.ghost} w-full`} disabled={pending} onClick={() => run(() => notABill(p.id))}>{t("not_bill")}</button>
          </div>
        </Panel>
        {manualEditor}
      </>
    );
  }

  return (
    <>
      {p.kind === "purchase" && p.ims && (
        <Panel title={t("ims_title")}>
          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <Chip tone={IMS_TONE[p.ims]}>{t(`ims_${p.ims}`)}</Chip>
              {p.rec && !isCN && <span className="text-[0.9rem] text-ink-2">{t("rec")}: <b className="text-ink">{t(`rec_${p.rec}`)}</b></span>}
            </div>
            {p.ims === "PENDING_ACTION" && p.imsDate && <p className="text-[0.9rem] text-ink-2">{t("ims_2b_date", { date: p.imsDate })}</p>}
            {isCN && <p className="text-[0.9rem] text-ink-2">{t("cn_pending_note")}</p>}
            {isCN && (
              <fieldset className="space-y-2 rounded-xl bg-ground p-3 ring-1 ring-line">
                <legend className="px-1 text-[0.9rem] font-medium">{t("cn_reversal")}</legend>
                {(["FULL", "PARTIAL", "NO_REVERSAL"] as const).map((k) => (
                  <label key={k} className="flex items-center gap-2 text-[0.95rem]">
                    <input type="radio" name="rev" checked={rev === k} onChange={() => setRev(k)} className="accent-[var(--blue)]" />{t(`rev_${k}`)}
                    {k === "PARTIAL" && rev === "PARTIAL" && (
                      <input value={revAmt} onChange={(e) => setRevAmt(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" placeholder="₹" aria-label={t("rev_PARTIAL")}
                        className="ml-auto h-9 w-28 rounded-xl bg-card px-3 ring-1 ring-line" />
                    )}
                  </label>
                ))}
                {p.reversal && <p className="text-[0.85rem] text-ink-3">{t("cn_reversed", { amount: p.reversal })}</p>}
              </fieldset>
            )}
            <div className="grid grid-cols-3 gap-2">
              <button disabled={pending || (isCN && rev === "PARTIAL" && !Number(revAmt))}
                onClick={() => run(() => (isCN ? imsAccept(p.id, rev, rev === "PARTIAL" ? Number(revAmt) : undefined) : decide(p.id, "accept")))}
                className={`${p.decision === "accept" ? btn.ink : btn.ghost} px-2`}>{t("rec_accept")}</button>
              {(["reject", "wait"] as const).map((d) => (
                <button key={d} disabled={pending} onClick={() => run(() => decide(p.id, d))} className={`${p.decision === d ? btn.ink : btn.ghost} px-2`}>{t(`rec_${d}`)}</button>
              ))}
            </div>
            {!isCN && p.filing !== "filed" && <button className={`${btn.ghost} w-full`} disabled={pending} onClick={() => run(() => markFiled(p.id))}>{t("mark_filed")}</button>}
          </div>
        </Panel>
      )}
      {p.blocked && (
        <Panel title={t("blocked_title")}>
          <div className="space-y-3 p-5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex items-center gap-2 text-ink-2"><ShieldAlert className="size-4 text-risk" />{t(p.blocked.override ? "blocked_overridden" : "blocked_amount")}</span>
              <span className={`amount text-[1.5rem] ${p.blocked.override ? "text-ink-3 line-through" : "text-risk"}`}>{p.blocked.amount}</span>
            </div>
            <ul className="space-y-2 text-[0.92rem]">
              {p.blocked.items.map((i, n) => (
                <li key={n} className="rounded-lg bg-ground px-3 py-2 ring-1 ring-line"><b>{i.text}</b> · <span className="text-band">{i.cite}</span>
                  <span className="block text-[0.85rem] text-ink-3">{t("blocked_exception")} {i.exception}</span></li>
              ))}
            </ul>
            {p.blocked.override ? <p className="text-[0.92rem]"><b>{t("blocked_reason")}</b> {p.blocked.override}</p> : (
              <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); start(async () => {
                const r = await overrideBlockedAction(p.id, reason);
                if ("ok" in r) toast.success(t("blocked_saved")); else toast.error(t("blocked_reason_short"));
              }); }}>
                <label htmlFor="reason" className="block text-[0.9rem] font-medium">{t("blocked_override")}</label>
                <textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder={t("blocked_reason_ph")}
                  className="w-full rounded-xl bg-ground px-3 py-2 ring-1 ring-line outline-none focus:ring-2 focus:ring-ink" />
                <button className={`${btn.ghost} w-full`} disabled={pending || reason.trim().length < 10}>{t("blocked_save")}</button>
              </form>
            )}
          </div>
        </Panel>
      )}
      {p.payment && (
        <Panel title={t("pay_title")}>
          <div className="space-y-3 p-5">
            <div className="flex items-center justify-between gap-3">
              <Chip tone={p.payment.status === "PAID" ? "safe" : p.payment.overdue ? "risk" : "amber"}>{t(`pay_${p.payment.status}`)}</Chip>
              {p.payment.status !== "PAID" && <span className={`text-[0.92rem] ${p.payment.overdue ? "font-medium text-risk" : "text-ink-2"}`}>
                {p.payment.overdue ? t("pay_overdue", { amount: p.payment.reverse }) : t("pay_by", { date: p.payment.deadline, days: p.payment.daysLeft })}</span>}
            </div>
            {p.payment.status !== "PAID" && (
              <>
                <button className={`${btn.leaf} w-full`} disabled={pending} onClick={() => run(() => payBill(p.id))}><Wallet className="size-4" />{t("mark_paid")}</button>
                <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const n = Number(paid); if (n > 0) run(() => payBill(p.id, n)); }}>
                  <input value={paid} onChange={(e) => setPaid(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" placeholder={t("paid_amount")} aria-label={t("paid_amount")}
                    className="h-11 min-w-0 flex-1 rounded-xl bg-ground px-4 ring-1 ring-line" />
                  <button className={btn.ghost} disabled={pending || !Number(paid)}>{t("save")}</button>
                </form>
              </>
            )}
            {p.payment.status === "PART_PAID" && <p className="text-[0.85rem] text-ink-3">{t("paid_so_far", { amount: p.payment.paid })}</p>}
          </div>
        </Panel>
      )}
      {p.kind === "purchase" && !isCN && p.reminder && p.filing !== "filed" && (
        <Panel title={t("remind")}>
          <div className="p-5">
            <div className="rounded-2xl rounded-br-md bg-[var(--wa-out)] px-4 py-3 text-[0.95rem] leading-relaxed whitespace-pre-wrap">{p.reminder}</div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className={btn.ghost} onClick={() => { navigator.clipboard.writeText(p.reminder!); toast.success(t("copied")); }}><Copy className="size-4" />{t("reminder_copy")}</button>
              <a className={btn.leaf} href={`https://wa.me/?text=${encodeURIComponent(p.reminder)}`} target="_blank" rel="noreferrer"><Send className="size-4" />WhatsApp</a>
            </div>
          </div>
        </Panel>
      )}
      {p.kind === "sale" && p.eway && (
        <Panel title={t("trucks_title")}>
          <div className="space-y-3 p-5">
            {p.eway.status === "blocked" ? (
              <p className="flex gap-2 font-medium text-risk"><ShieldAlert className="mt-0.5 size-5 shrink-0" />{t("eway_blocked")}</p>
            ) : p.eway.status === "generated" || p.eway.status === "delivered" ? (
              <>
                <div className="flex flex-wrap items-center gap-2"><SimBadge /><span className="font-semibold">{p.eway.ref}</span>{p.eway.vehicle && <span>· {p.eway.vehicle}</span>}</div>
                <p className="text-[0.95rem]">{p.eway.until ? t("eway_valid", { time: p.eway.until }) : t("eway_no_partb")}</p>
                {p.eway.status === "delivered" ? <p className="text-ink-2">{t("eway_delivered")}</p> : (
                  <>
                    {p.eway.stage && p.eway.stage !== "ok" && <Chip tone="risk">{t(`stage_${p.eway.stage}`)}</Chip>}
                    {p.eway.exposure && (
                      <dl className="rounded-xl bg-ground p-3 text-[0.92rem] ring-1 ring-line">
                        <dt className="mb-1 font-medium">{t("exposure_title")}</dt>
                        <dd className="flex justify-between"><span>{t("exp_forward")}</span><b className="tnum text-risk">{p.eway.exposure.forward}</b></dd>
                        <dd className="flex justify-between"><span>{t("exp_absent")}</span><b className="tnum">{p.eway.exposure.absent}</b></dd>
                        <dd className="flex justify-between text-ink-3"><span>{t("exp_clerical")}</span><span className="tnum">{p.eway.exposure.clerical}</span></dd>
                      </dl>
                    )}
                    {p.eway.until && (
                      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const n = Number(kmLeft); if (n > 0) start(async () => {
                        const r = await extendEwayAction(p.eway!.id, n);
                        if ("ok" in r) toast.success(t("extended")); else toast.error(t(`ext_${r.error}`));
                      }); }}>
                        <input value={kmLeft} onChange={(e) => setKmLeft(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder={t("km_left")} aria-label={t("km_left")}
                          className="h-11 w-28 rounded-xl bg-ground px-4 ring-1 ring-line" />
                        <button className={btn.ink} disabled={pending || !Number(kmLeft)}>{t("extend")}</button>
                      </form>
                    )}
                    <button className={`${btn.ghost} w-full`} disabled={pending} onClick={() => run(() => ewayDelivered(p.eway!.id))}>{t("delivered")}</button>
                  </>
                )}
              </>
            ) : p.eway.status === "ready" ? (
              <button className={`${btn.ink} w-full`} disabled={pending} onClick={() => run(() => createEway(p.eway!.id))}><Truck className="size-4" />{t("create_eway")}</button>
            ) : p.eway.status === "draft" ? (
              <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); const n = Number(km); if (n > 0) run(() => setEwayDistance(p.id, n, odc)); }}>
                <div className="flex gap-2">
                  <input value={km} onChange={(e) => setKm(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder={t("km")} aria-label={t("km")} className="h-11 w-28 rounded-xl bg-ground px-4 ring-1 ring-line" />
                  <button className={btn.ink} disabled={pending}>{t("eway_draft")}</button>
                </div>
                <label className="flex items-center gap-2 text-[0.92rem] text-ink-2"><input type="checkbox" checked={odc} onChange={(e) => setOdc(e.target.checked)} className="accent-[var(--blue)]" />{t("odc")}</label>
              </form>
            ) : <p className="text-ink-2">{t("eway_waiting")}</p>}
          </div>
        </Panel>
      )}
      {manualEditor}
    </>
  );
}
