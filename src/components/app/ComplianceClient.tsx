"use client";
import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Bell, BellOff, CalendarPlus, Check, Copy, FilePlus2, Loader2, MessageCircleQuestion, RefreshCw, RotateCcw, Trash2, Undo2, X } from "lucide-react";
import { ENTITIES, FOODS, GST_SCHEMES, LICENCE_KINDS, STAFF, TURNOVERS, type Profile } from "@/compliance/profile";
import {
  saveProfile, setTaskStatus, addCustomTask, rescheduleTask, deleteCustomTask, toggleReminders,
  addLicence, removeLicence, addSenderEmail, removeSenderEmail, checkMail, addMail, retryMail, deleteMail, mailToBills,
} from "@/app/app/compliance/actions";
import { btn } from "./ui";

/** Choices as large tappable pills (radio buttons underneath, so it works with a keyboard and screen readers). */
function Choice({ name, options, value, label, labelFor }: { name: string; options: readonly string[]; value?: string; label: string; labelFor: (o: string) => string }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[0.95rem] font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="cursor-pointer">
            <input type="radio" name={name} value={o} defaultChecked={value === o} required className="peer sr-only" />
            <span className="inline-flex min-h-11 items-center rounded-full bg-card px-4 text-[0.95rem] ring-1 ring-line-strong transition-colors duration-150 peer-checked:bg-band peer-checked:text-band-ink peer-checked:ring-band peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue hover:ring-ink-3">
              {labelFor(o)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Toggle({ name, label, hint, checked }: { name: string; label: string; hint: string; checked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-card p-4 ring-1 ring-line hover:ring-line-strong">
      <input type="checkbox" name={name} defaultChecked={checked} className="mt-0.5 size-5 shrink-0 accent-[var(--band)]" />
      <span><span className="block font-medium">{label}</span><span className="block text-[0.88rem] leading-snug text-ink-3">{hint}</span></span>
    </label>
  );
}

/** Six plain questions. Everything on the compliance list comes from these answers. */
export function ProfileForm({ profile, onDone }: { profile?: Profile | null; onDone?: () => void }) {
  const t = useTranslations("cmp");
  const [pending, start] = useTransition();
  return (
    <form className="space-y-6" action={(fd) => start(async () => {
      const r = await saveProfile(fd);
      if ("error" in r) toast.error(t("q_missing")); else { toast.success(t("saved")); onDone?.(); }
    })}>
      <Choice name="entity" options={ENTITIES} value={profile?.entity} label={t("q_entity")} labelFor={(o) => t(`entity_${o}`)} />
      <Choice name="staff" options={STAFF} value={profile?.staff} label={t("q_staff")} labelFor={(o) => t(`staff_${o}`)} />
      <Choice name="gst" options={GST_SCHEMES} value={profile?.gst ?? "regular"} label={t("q_gst")} labelFor={(o) => t(`gst_${o}`)} />
      <Choice name="turnover" options={TURNOVERS} value={profile?.turnover} label={t("q_turnover")} labelFor={(o) => t(`to_${o}`)} />
      <Choice name="food" options={FOODS} value={profile?.food ?? "none"} label={t("q_food")} labelFor={(o) => t(`food_${o}`)} />
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Toggle name="tds" label={t("q_tds")} hint={t("q_tds_d")} checked={profile?.tds} />
        <Toggle name="trade" label={t("q_trade")} hint={t("q_trade_d")} checked={profile?.trade} />
        <Toggle name="factory" label={t("q_factory")} hint={t("q_factory_d")} checked={profile?.factory} />
        <Toggle name="foodManufacturer" label={t("q_food_mfg")} hint={t("q_food_mfg_d")} checked={profile?.foodManufacturer} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className={btn.ink} disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />}{profile ? t("save_changes") : t("make_list")}</button>
        {onDone && <button type="button" className={btn.ghost} onClick={onDone}>{t("cancel")}</button>}
        <p className="text-[0.88rem] text-ink-3">{t("q_private")}</p>
      </div>
    </form>
  );
}

/** The profile summary with a "Change answers" switch that opens the form in place. */
export function ProfileEditor({ profile, summary }: { profile: Profile; summary: string[] }) {
  const t = useTranslations("cmp");
  const [open, setOpen] = useState(false);
  if (open) return <div className="p-5"><ProfileForm profile={profile} onDone={() => setOpen(false)} /></div>;
  return (
    <div className="px-5 py-4">
      <ul className="flex flex-wrap gap-1.5">{summary.map((s) => <li key={s} className="rounded-full bg-ground px-3 py-1 text-[0.85rem] text-ink-2">{s}</li>)}</ul>
      <button className={`${btn.ghost} mt-4 min-h-10 px-4 text-[0.9rem]`} onClick={() => setOpen(true)}>{t("change_answers")}</button>
    </div>
  );
}

export function TaskButtons({ id, status, canSkip }: { id: string; status: "open" | "done" | "not_needed"; canSkip: boolean }) {
  const t = useTranslations("cmp");
  const [pending, start] = useTransition();
  const act = (s: "done" | "not_needed" | "open", msg: string) => start(async () => {
    await setTaskStatus(id, s);
    // The row moves to "Done recently" on refresh, so the toast carries the undo.
    toast.success(msg, s === "open" ? undefined : { action: { label: t("undo"), onClick: () => { void setTaskStatus(id, "open").then(() => toast.success(t("reopened"))); } } });
  });
  if (status !== "open")
    return <button className={`${btn.ghost} min-h-10 px-4 text-[0.9rem]`} disabled={pending} onClick={() => act("open", t("reopened"))}><Undo2 className="size-4" />{t("undo")}</button>;
  return (
    <span className="flex flex-wrap gap-2">
      <button className={`${btn.safe} min-h-10 px-4 text-[0.9rem]`} disabled={pending} onClick={() => act("done", t("marked_done"))}><Check className="size-4" />{t("mark_done")}</button>
      {canSkip && <button className={`${btn.ghost} min-h-10 px-4 text-[0.9rem]`} disabled={pending} onClick={() => act("not_needed", t("marked_skip"))}>{t("not_needed")}</button>}
    </span>
  );
}

export function AskAbout({ text, label }: { text: string; label: string }) {
  return (
    <button type="button" className={`${btn.ghost} min-h-10 px-4 text-[0.9rem]`} onClick={() => {
      (window as { __lekhaAsk?: string | null }).__lekhaAsk = text;
      window.dispatchEvent(new Event("lekha:ask"));
    }}><MessageCircleQuestion className="size-4" />{label}</button>
  );
}

export function LicenceForm() {
  const t = useTranslations("cmp");
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  if (!open) return <button className={`${btn.ghost} min-h-10 px-4 text-[0.9rem]`} onClick={() => setOpen(true)}><FilePlus2 className="size-4" />{t("lic_add")}</button>;
  return (
    <form className="space-y-3" action={(fd) => start(async () => {
      const r = await addLicence(fd);
      if ("error" in r) toast.error(t("lic_bad")); else { toast.success(t("saved")); setOpen(false); }
    })}>
      <label className="block"><span className="mb-1 block text-[0.85rem] text-ink-3">{t("lic_kind")}</span>
        <select name="kind" required className="h-11 w-full rounded-xl bg-card px-3 ring-1 ring-line-strong">
          {LICENCE_KINDS.map((k) => <option key={k} value={k}>{t(`lic_${k}`)}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block"><span className="mb-1 block text-[0.85rem] text-ink-3">{t("lic_number")}</span>
          <input name="number" className="mono h-11 w-full rounded-xl bg-card px-3 ring-1 ring-line-strong" /></label>
        <label className="block"><span className="mb-1 block text-[0.85rem] text-ink-3">{t("lic_valid")}</span>
          <input name="validUntil" type="date" className="h-11 w-full rounded-xl bg-card px-3 ring-1 ring-line-strong" /></label>
      </div>
      <div className="flex gap-2">
        <button className={`${btn.ink} min-h-10 px-4 text-[0.9rem]`} disabled={pending}>{t("save")}</button>
        <button type="button" className={`${btn.ghost} min-h-10 px-4 text-[0.9rem]`} onClick={() => setOpen(false)}>{t("cancel")}</button>
      </div>
    </form>
  );
}

export function RemoveButton({ id, kind, label }: { id: string; kind: "licence" | "email"; label: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" aria-label={label} title={label} disabled={pending} className="grid size-10 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-ground hover:text-risk"
      onClick={() => start(async () => { if (kind === "licence") await removeLicence(id); else await removeSenderEmail(id); })}>
      {pending ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
    </button>
  );
}

export function ReminderToggle({ paused }: { paused: boolean }) {
  const t = useTranslations("cmp");
  const [pending, start] = useTransition();
  const [optPaused, setOptPaused] = useOptimistic(paused, (_cur: boolean, next: boolean) => next);
  return (
    <button type="button" disabled={pending} onClick={() => start(async () => {
      const next = !optPaused;
      setOptPaused(next);
      await toggleReminders(next);
      toast.success(t(next ? "reminders_paused" : "reminders_resumed"));
    })} className={`${optPaused ? btn.ghost : btn.safe} min-h-10 shrink-0 px-4 text-[0.9rem]`}>
      {optPaused ? <BellOff className="size-4" /> : <Bell className="size-4" />}
      {t(optPaused ? "reminders_off" : "reminders_on")}
    </button>
  );
}

/** Status bar actions + expandable full-width custom-reminder form below it so controls never stretch. */
export function ComplianceHeader({ paused, children }: { paused: boolean; children: React.ReactNode }) {
  const t = useTranslations("cmp");
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3" data-tour="cmp-status">
        {children}
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <ReminderToggle paused={paused} />
          {!open && (
            <button type="button" className={`${btn.ghost} min-h-10 shrink-0 px-4 text-[0.9rem]`} onClick={() => setOpen(true)}>
              <CalendarPlus className="size-4" />{t("custom_add")}
            </button>
          )}
        </div>
      </div>
      {open && (
        <form
          className="mt-4 grid gap-3 rounded-[20px] bg-card p-4 ring-1 ring-line sm:grid-cols-[1fr_12.5rem_auto] sm:items-end sm:p-5"
          action={(fd) => start(async () => {
            const r = await addCustomTask(fd);
            if ("error" in r) toast.error(t("custom_bad"));
            else { toast.success(t("saved")); setOpen(false); }
          })}
        >
          <label className="block min-w-0">
            <span className="mb-1 block text-[0.85rem] text-ink-3">{t("custom_title")}</span>
            <input name="title" required minLength={2} maxLength={120} placeholder={t("custom_ph")} className="h-11 w-full rounded-xl bg-ground px-3.5 ring-1 ring-line-strong focus:ring-2 focus:ring-ink focus:outline-none" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[0.85rem] text-ink-3">{t("last_date")}</span>
            <input name="dueDate" type="date" required className="h-11 w-full rounded-xl bg-ground px-3 ring-1 ring-line-strong focus:ring-2 focus:ring-ink focus:outline-none" />
          </label>
          <div className="flex items-center gap-2">
            <button type="submit" className={`${btn.ink} min-h-11 px-5 text-[0.9rem]`} disabled={pending}>{t("save")}</button>
            <button type="button" className={`${btn.ghost} min-h-11 px-4 text-[0.9rem]`} onClick={() => setOpen(false)}>{t("cancel")}</button>
          </div>
        </form>
      )}
    </div>
  );
}

export function TaskDateEditor({ id, dueDate, canDelete }: { id: string; dueDate: string; canDelete: boolean }) {
  const t = useTranslations("cmp");
  const [pending, start] = useTransition();
  const [date, setDate] = useState(dueDate);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label={t("last_date")}
        className="h-10 rounded-xl bg-card px-3 text-[0.9rem] ring-1 ring-line-strong" />
      {date !== dueDate && (
        <button type="button" disabled={pending} className={`${btn.ink} min-h-10 px-3 text-[0.88rem]`}
          onClick={() => start(async () => {
            const r = await rescheduleTask(id, date);
            if ("error" in r) toast.error(t("custom_bad")); else toast.success(t("saved"));
          })}>{t("reschedule")}</button>
      )}
      {canDelete && (
        <button type="button" disabled={pending} className={`${btn.ghost} min-h-10 px-3 text-[0.88rem] hover:text-risk`}
          onClick={() => start(async () => { await deleteCustomTask(id); toast.success(t("deleted")); })}>
          <Trash2 className="size-4" />{t("remove")}
        </button>
      )}
    </div>
  );
}

export function CopyText({ text, label }: { text: string; label: string }) {
  const t = useTranslations("cmp");
  return (
    <button type="button" className={`${btn.ink} min-h-10 shrink-0 px-4 text-[0.9rem]`} onClick={() => { navigator.clipboard.writeText(text); toast.success(t("copied")); }}>
      <Copy className="size-4" />{label}
    </button>
  );
}

export function SenderForm() {
  const t = useTranslations("cmp");
  const [pending, start] = useTransition();
  const [value, setValue] = useState("");
  return (
    <form className="flex gap-2" action={(fd) => start(async () => {
      const r = await addSenderEmail(fd);
      if ("error" in r) toast.error(t(r.error === "taken" ? "sender_taken" : "sender_bad")); else { setValue(""); toast.success(t("saved")); }
    })}>
      <input name="email" type="email" required value={value} onChange={(e) => setValue(e.target.value)} placeholder="you@yourshop.in" aria-label={t("sender_add")}
        className="h-11 min-w-0 flex-1 rounded-full bg-card px-4 ring-1 ring-line-strong" />
      <button className={`${btn.ink} min-h-11 shrink-0 px-4 text-[0.9rem]`} disabled={pending}>{t("sender_add")}</button>
    </form>
  );
}

export function CheckMailButton() {
  const t = useTranslations("cmp");
  const [pending, start] = useTransition();
  return (
    <button className={`${btn.ghost} min-h-10 px-4 text-[0.9rem]`} disabled={pending} onClick={() => start(async () => {
      const r = await checkMail();
      if ("error" in r) toast.error(t(r.error === "not_connected" ? "mailbox_off" : "mailbox_error"));
      else toast.success(r.fetched ? t("mail_fetched", { count: r.fetched }) : t("mail_none_new"));
    })}>{pending ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}{t("check_mail")}</button>
  );
}

/** Paste a mail or drop a .eml / PDF / photo. Lekha reads it straight away. */
export function AddMailForm() {
  const t = useTranslations("cmp");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <form className="space-y-3" action={(fd) => start(async () => {
      const r = await addMail(fd);
      if ("error" in r) { toast.error(t(`add_err_${r.error}`)); return; }
      toast.success(t(r.status === "skipped" ? "add_skipped" : r.status === "done" ? "add_read" : "add_waiting"));
      router.push(`/app/compliance/inbox/${r.id}`);
    })}>
      <input name="subject" placeholder={t("add_subject")} aria-label={t("add_subject")} className="h-11 w-full rounded-xl bg-card px-4 ring-1 ring-line-strong" />
      <textarea name="text" rows={5} placeholder={t("add_text")} aria-label={t("add_text")} className="w-full rounded-xl bg-card px-4 py-3 ring-1 ring-line-strong" />
      <label className="block text-[0.9rem] text-ink-2">{t("add_file")}
        <input name="file" type="file" accept=".eml,message/rfc822,application/pdf,image/*" className="mt-1.5 block w-full text-[0.9rem] file:mr-3 file:rounded-full file:border-0 file:bg-ground file:px-4 file:py-2 file:font-medium" />
      </label>
      <button className={btn.ink} disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />}{pending ? t("reading") : t("add_go")}</button>
    </form>
  );
}

export function MailActions({ id, billIndex, failed }: { id: string; billIndex: number | null; failed: boolean }) {
  const t = useTranslations("cmp");
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap gap-2">
      {billIndex !== null && (
        <button className={btn.ink} disabled={pending} onClick={() => start(async () => {
          const r = await mailToBills(id, billIndex);
          if ("error" in r) toast.error(t("add_err_failed")); else { toast.success(t("to_bills_done")); window.dispatchEvent(new Event("lekha:ask")); }
        })}><FilePlus2 className="size-4" />{t("to_bills")}</button>
      )}
      {failed && <button className={btn.ghost} disabled={pending} onClick={() => start(async () => { await retryMail(id); })}><RotateCcw className="size-4" />{t("retry")}</button>}
      <button className={`${btn.ghost} hover:text-risk`} disabled={pending} onClick={() => { if (confirm(t("delete_confirm"))) start(async () => { await deleteMail(id); }); }}>
        <Trash2 className="size-4" />{t("delete_mail")}
      </button>
    </div>
  );
}
