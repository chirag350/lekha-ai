"use client";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { AlertTriangle, Camera, CheckCircle2, CloudOff, FileText, Loader2, Lock, Mic, Send, Square, Volume2, X } from "lucide-react";
import { Thinking } from "@/components/chat/Thinking";
import { DemoPin } from "@/components/DemoPin";
import { SimBadge } from "@/components/brand";
import { enqueue, flush, queued } from "@/lib/offline-queue";
import {
  onboardOwner, sendSetupCode, setOwnerPin, giveConsent, startVisitAction, setBillField, confirmBillAssisted, sendReminderAssisted, approveReturnAssisted,
} from "./actions";

const input = "h-12 w-full rounded-2xl bg-ground px-4 text-[1.05rem] ring-1 ring-line outline-none focus:ring-2 focus:ring-ink";
const big = "press inline-flex w-full items-center justify-center gap-2 min-h-13 rounded-full px-5 py-3 text-[1.05rem] font-semibold disabled:opacity-50";
const card = "rounded-[24px] bg-card p-5 ring-1 ring-line sm:p-6";
type Res = { ok: true } | { error: string } | { ok: true; [k: string]: unknown };

/** The owner types their own PIN here. Nothing that matters happens without it. */
export function PinModal({ title, onClose, onPin, demoPin }: { title: string; onClose: () => void; onPin: (pin: string) => Promise<Res>; demoPin?: string }) {
  const t = useTranslations("janai");
  const [pin, setPin] = useState("");
  const [pending, start] = useTransition();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-3 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true" aria-labelledby="pin-title">
      <form className="w-full max-w-sm rounded-[28px] bg-card p-6 shadow-[var(--shadow-lg)]" onSubmit={(e) => { e.preventDefault(); start(async () => {
        const r = await onPin(pin);
        if ("error" in r) { toast.error(t(`err_${r.error}`)); setPin(""); } else onClose();
      }); }}>
        <div className="flex items-start justify-between gap-3">
          <h2 id="pin-title" className="text-[1.15rem] font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t("cancel")} className="grid size-9 place-items-center rounded-full text-ink-3"><X className="size-5" /></button>
        </div>
        <p className="mt-1 flex items-center gap-2 text-[0.95rem] text-ink-2"><Lock className="size-4 shrink-0" />{t("pin_owner_only")}</p>
        <input ref={ref} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" type="password" autoComplete="off" placeholder="••••"
          aria-label={t("pin")} className="tnum mt-4 h-16 w-full rounded-2xl bg-ground text-center text-[2rem] tracking-[0.5em] placeholder:tracking-[0.35em] placeholder:text-ink-3/50 ring-1 ring-line outline-none focus:ring-2 focus:ring-ink" />
        {demoPin && <DemoPin pin={demoPin} onFill={setPin} className="mt-3 w-full justify-center" />}
        <button disabled={pending || !(pin.length === 4 || pin.length === 6)} className={`${big} mt-4 bg-band text-band-ink`}>
          {pending ? <Loader2 className="size-5 animate-spin" /> : <CheckCircle2 className="size-5" />}{t("pin_confirm")}
        </button>
      </form>
    </div>
  );
}

export function NewOwner() {
  const t = useTranslations("janai");
  const [pending, start] = useTransition();
  return (
    <form className="mt-3 space-y-2.5" action={(fd) => start(async () => { const r = await onboardOwner(fd); if (r && "error" in r) toast.error(t(`err_${r.error}`)); })}>
      <input name="name" required placeholder={t("f_name")} aria-label={t("f_name")} className={input} />
      <input name="biz" required placeholder={t("f_biz")} aria-label={t("f_biz")} className={input} />
      <input name="phone" required inputMode="tel" placeholder={t("f_phone")} aria-label={t("f_phone")} className={input} />
      <input name="gstin" placeholder={t("f_gstin")} aria-label={t("f_gstin")} className={`${input} uppercase`} />
      <select name="lang" defaultValue="en" aria-label={t("f_lang")} className={input}><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option><option value="en">English</option></select>
      <select name="filing" defaultValue="MONTHLY" aria-label={t("f_filing")} className={input}><option value="MONTHLY">{t("f_monthly")}</option><option value="QRMP">{t("f_qrmp")}</option></select>
      <p className="pt-1 text-[0.92rem] font-medium">{t("f_pin_owner")}</p>
      <div className="grid grid-cols-2 gap-2">
        <input name="pin" required inputMode="numeric" type="password" pattern="\d{4}|\d{6}" placeholder={t("pin")} aria-label={t("pin")} className={`${input} tnum text-center tracking-[0.3em]`} />
        <input name="pin2" required inputMode="numeric" type="password" pattern="\d{4}|\d{6}" placeholder={t("pin_again")} aria-label={t("pin_again")} className={`${input} tnum text-center tracking-[0.3em]`} />
      </div>
      <button disabled={pending} className={`${big} bg-band text-band-ink`}>{t("f_create")}</button>
    </form>
  );
}

/** Existing owner without an assisted PIN: a code on their own phone proves it's them. */
export function SetPin({ businessId }: { businessId: string }) {
  const t = useTranslations("janai");
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState(""), [pin, setPin] = useState(""), [pin2, setPin2] = useState("");
  const [pending, start] = useTransition();
  return (
    <section className={`space-y-4 ${card}`}>
      <h2 className="text-[1.3rem] font-semibold">{t("setpin_title")}</h2>
      <p className="text-ink-2">{t("setpin_sub")}</p>
      {!sent ? (
        <button className={`${big} bg-band text-band-ink`} disabled={pending} onClick={() => start(async () => { const r = await sendSetupCode(businessId); if ("ok" in r) setSent(true); else toast.error(t(`err_${r.error}`)); })}>
          <Send className="size-5" />{t("send_code")}</button>
      ) : (
        <form className="space-y-2.5" onSubmit={(e) => { e.preventDefault(); start(async () => {
          const r = await setOwnerPin(businessId, code, pin, pin2);
          if ("ok" in r) { toast.success(t("pin_saved")); router.refresh(); } else toast.error(t(`err_${r.error}`));
        }); }}>
          <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder={t("code")} aria-label={t("code")} className={`${input} tnum text-center tracking-[0.3em]`} />
          <div className="grid grid-cols-2 gap-2">
            <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" type="password" placeholder={t("pin")} aria-label={t("pin")} className={`${input} tnum text-center tracking-[0.3em]`} />
            <input value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" type="password" placeholder={t("pin_again")} aria-label={t("pin_again")} className={`${input} tnum text-center tracking-[0.3em]`} />
          </div>
          <button disabled={pending || code.length !== 6} className={`${big} bg-band text-band-ink`}>{t("pin_save")}</button>
        </form>
      )}
    </section>
  );
}

/** Plain-language consent, read aloud with Sarvam Bulbul when available; agreed with the owner's PIN. */
const LANGS = [["kn", "ಕನ್ನಡ"], ["hi", "हिन्दी"], ["en", "English"]] as const;
export function Consent({ businessId, texts, ownerLang, startLang, demoPin }: { businessId: string; texts: Record<string, string>; ownerLang: string; startLang: string; demoPin?: string }) {
  const t = useTranslations("janai");
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [lang, setLang] = useState(startLang);
  const [audio, setAudio] = useState<"idle" | "loading" | "none">("idle");
  const players = useRef<Record<string, HTMLAudioElement>>({});
  const play = async () => {
    const ready = players.current[lang];
    if (ready) { void ready.play(); return; }
    setAudio("loading");
    const r = await fetch(`/api/janai/consent-audio?lang=${lang}`).catch(() => null);
    if (!r || r.status !== 200) { setAudio("none"); return; }
    const a = new Audio(URL.createObjectURL(await r.blob()));
    players.current[lang] = a;
    setAudio("idle");
    void a.play();
  };
  return (
    <section className={`space-y-5 ${card}`}>
      <h2 className="text-[1.3rem] font-semibold">{t("consent_title")}</h2>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[0.88rem] text-ink-3">{t("read_in")}</span>
        <div role="tablist" className="inline-flex rounded-full bg-ground p-1 ring-1 ring-line">
          {LANGS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={lang === id} lang={id} onClick={() => { setLang(id); setAudio("idle"); }}
              className={`relative min-h-9 rounded-full px-3.5 text-[0.92rem] font-medium transition-colors duration-150 ${lang === id ? "bg-ink text-band-ink" : "text-ink-2 hover:text-ink"}`}>
              {label}{id === ownerLang && <span className={`absolute right-1.5 top-1.5 size-1.5 rounded-full ${lang === id ? "bg-mark" : "bg-ink"}`} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <span className="text-[0.85rem] text-ink-3">● {t("owners_lang")}</span>
      </div>
      <ul lang={lang} className="space-y-2.5">
        {(texts[lang] ?? "").split("\n").filter(Boolean).map((line, i) => (
          <li key={i} className="flex gap-3 text-[1.1rem] leading-relaxed"><CheckCircle2 className="mt-1.5 size-5 shrink-0 text-safe" strokeWidth={1.75} />{line}</li>
        ))}
      </ul>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {audio === "none" ? <p className="self-center text-[0.9rem] text-ink-3">{t("audio_none")}</p> : (
          <button onClick={play} className={`${big} bg-card text-ink ring-1 ring-line-strong hover:ring-ink-3`}>{audio === "loading" ? <Loader2 className="size-5 animate-spin" /> : <Volume2 className="size-5" />}{t("listen")}</button>
        )}
        <button onClick={() => setAsk(true)} className={`${big} bg-band text-band-ink hover:bg-band-2`}><CheckCircle2 className="size-5" />{t("agree")}</button>
      </div>
      {ask && <PinModal title={t("agree")} demoPin={demoPin} onClose={() => setAsk(false)} onPin={async (pin) => { const r = await giveConsent(businessId, pin); if ("ok" in r) { toast.success(t("consent_saved")); router.refresh(); } return r; }} />}
    </section>
  );
}

type Bill = { id: string; status: string; party: string; no: string; date: string; total: string; field: string | null; fieldLabel: string; issues: string[] };
type Reminder = { id: string; supplier: string; text: string };
type Ret = { period: string; month: string; status: string; cash: string; simRef: string | null } | null;

/** The visit desk: capture bills with the owner present; confirm, send and approve only with the owner's PIN. */
export function Desk({ businessId, active, bills, reminders, ret, demoPin }: { businessId: string; active: boolean; bills: Bill[]; reminders: Reminder[]; ret: Ret; demoPin?: string }) {
  const t = useTranslations("janai");
  const lang = useLocale();
  const router = useRouter();
  const scope = `janai:${businessId}`;
  const [modal, setModal] = useState<null | { title: string; run: (pin: string) => Promise<Res> }>(null);
  const [busy, setBusy] = useState<null | "reading" | "listening">(null);
  const [replies, setReplies] = useState<string[]>([]);
  const [waiting, setWaiting] = useState(0);
  const [recording, setRecording] = useState(false);
  const rec = useRef<MediaRecorder | null>(null);
  const photo = useRef<HTMLInputElement>(null), pdf = useRef<HTMLInputElement>(null);

  const send = useCallback((fd: FormData) => { fd.set("businessId", businessId); return fetch("/api/janai/upload", { method: "POST", body: fd }); }, [businessId]);
  const refreshWaiting = useCallback(async () => setWaiting((await queued(scope)).length), [scope]);
  const sync = useCallback(async () => {
    if (!navigator.onLine) return;
    const n = await flush(send, scope);
    await refreshWaiting();
    if (n) { toast.success(t("synced", { count: n })); router.refresh(); }
  }, [send, scope, refreshWaiting, router, t]);
  useEffect(() => {
    // Read this visit's offline queue once, then send it whenever the connection comes back.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshWaiting().then(sync);
    window.addEventListener("online", sync);
    return () => window.removeEventListener("online", sync);
  }, [refreshWaiting, sync]);

  const upload = async (file: File) => {
    if (!navigator.onLine) {
      if (await enqueue(file, lang, scope)) { toast.info(t("saved_offline")); await refreshWaiting(); } else toast.error(t("err_none"));
      return;
    }
    setReplies([]);
    setBusy(file.type.startsWith("audio/") ? "listening" : "reading");
    const fd = new FormData(); fd.set("file", file); fd.set("lang", lang);
    const r = await send(fd).catch(() => null);
    setBusy(null);
    if (!r) { if (await enqueue(file, lang, scope)) { toast.info(t("saved_offline")); await refreshWaiting(); } return; }
    if (r.status === 401) { toast.error(t("err_visit")); router.refresh(); return; }
    if (!r.ok) { toast.error(t("err_upload")); return; }
    const j = (await r.json()) as { replies: string[] };
    setReplies(j.replies);
    toast.success(t("uploaded"));
    router.refresh();
  };
  const voice = async () => {
    if (recording) { rec.current?.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const r = new MediaRecorder(stream, { mimeType: mime });
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => { stream.getTracks().forEach((x) => x.stop()); setRecording(false); void upload(new File(chunks, `voice.${mime.includes("webm") ? "webm" : "m4a"}`, { type: mime })); };
      rec.current = r; r.start(); setRecording(true);
      setTimeout(() => r.state === "recording" && r.stop(), 28_000);
    } catch { toast.error(t("err_mic")); }
  };

  if (!active) return (
    <section className={`space-y-4 ${card}`}>
      <span className="grid size-12 place-items-center rounded-2xl bg-mark"><Lock className="size-6" strokeWidth={1.75} /></span>
      <h2 className="text-[1.3rem] font-semibold">{t("start_title")}</h2>
      <p className="text-[1.02rem] leading-relaxed text-ink-2">{t("start_sub")}</p>
      <button className={`${big} bg-band text-band-ink hover:bg-band-2`} onClick={() => setModal({ title: t("start_title"), run: async (pin) => { const r = await startVisitAction(businessId, pin); if ("ok" in r) router.refresh(); return r; } })}>
        <Lock className="size-5" />{t("start_btn")}</button>
      {waiting > 0 && <p className="flex items-center gap-2 rounded-xl bg-amber-soft/50 px-3 py-2 text-[0.92rem]"><CloudOff className="size-4 text-band" />{t("waiting_pin", { count: waiting })}</p>}
      {modal && <PinModal title={modal.title} demoPin={demoPin} onClose={() => setModal(null)} onPin={modal.run} />}
    </section>
  );

  const pinFor = (title: string, run: (pin: string) => Promise<Res>) => setModal({ title, run: async (pin) => { const r = await run(pin); if ("ok" in r) { toast.success(t("done")); router.refresh(); } return r; } });
  return (
    <div className="space-y-5">
      <section className={card}>
        <h2 className="text-[1.3rem] font-semibold">{t("capture_title")}</h2>
        <p className="mt-1 text-[0.98rem] text-ink-2">{t("capture_sub")}</p>
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <button disabled={!!busy} onClick={() => photo.current?.click()} className="press flex min-h-28 flex-col items-center justify-center gap-2 rounded-[20px] bg-band font-semibold text-band-ink hover:bg-band-2 disabled:opacity-50"><Camera className="size-7 text-mark" strokeWidth={1.75} />{t("photo")}</button>
          <button disabled={!!busy} onClick={() => pdf.current?.click()} className="press flex min-h-28 flex-col items-center justify-center gap-2 rounded-[20px] bg-ground font-semibold ring-1 ring-line hover:ring-ink-3 disabled:opacity-50"><FileText className="size-7" strokeWidth={1.75} />{t("pdf")}</button>
          <button disabled={!!busy} onClick={voice} className={`press flex min-h-28 flex-col items-center justify-center gap-2 rounded-[20px] font-semibold text-white disabled:opacity-50 ${recording ? "animate-pulse bg-risk" : "bg-wa hover:bg-wa-deep"}`}>
            {recording ? <Square className="size-7 fill-white" /> : <Mic className="size-7" />}{recording ? t("stop") : t("voice")}</button>
        </div>
        <input ref={photo} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void upload(f); }} />
        <input ref={pdf} type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void upload(f); }} />
        {busy && <div className="mt-4"><Thinking steps={[busy]} scan={busy === "reading"} /></div>}
        {waiting > 0 && <p className="mt-3 flex items-center gap-2 rounded-xl bg-amber-soft/50 px-3 py-2 text-[0.92rem]" role="status"><CloudOff className="size-4 text-band" />{t("waiting", { count: waiting })}</p>}
        {!!replies.length && (
          <div className="mt-3 space-y-2" aria-live="polite">
            {replies.map((r, i) => <p key={i} className="whitespace-pre-wrap rounded-2xl rounded-tl-md bg-ground px-4 py-2.5 text-[0.95rem]">{r}</p>)}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-[1.15rem] font-semibold">{t("bills_title")}</h2>
        {bills.length ? <ul className="space-y-2">{bills.map((b) => <BillRow key={b.id} b={b} businessId={businessId} onConfirm={() => pinFor(t("confirm_title", { no: b.no }), (pin) => confirmBillAssisted(businessId, b.id, pin))} />)}</ul>
          : <p className="flex items-center gap-2 rounded-[20px] bg-card px-5 py-5 text-ink-2 ring-1 ring-line"><CheckCircle2 className="size-5 text-safe" strokeWidth={1.75} />{t("bills_none")}</p>}
      </section>

      {!!reminders.length && (
        <section>
          <h2 className="mb-3 text-[1.15rem] font-semibold">{t("rem_title")}</h2>
          <ul className="space-y-2">{reminders.map((r) => (
            <li key={r.id} className={`space-y-3 ${card}`}>
              <p className="font-medium">{r.supplier}</p>
              <p className="max-h-32 overflow-auto whitespace-pre-wrap rounded-xl bg-[var(--wa-out)] px-3 py-2 text-[0.92rem]">{r.text}</p>
              <button className={`${big} bg-band text-band-ink hover:bg-band-2`} onClick={() => pinFor(t("rem_send"), (pin) => sendReminderAssisted(businessId, r.id, pin))}><Send className="size-5" />{t("rem_send")}</button>
            </li>
          ))}</ul>
        </section>
      )}

      {ret && (
        <section className={`space-y-3 ${card}`}>
          <div className="flex items-baseline justify-between gap-3"><h2 className="text-[1.15rem] font-semibold">{t("ret_title", { month: ret.month })}</h2><span className="amount text-[1.8rem]">{ret.cash}</span></div>
          <p className="text-[0.92rem] text-ink-2">{t("ret_cash")}</p>
          {ret.status === "draft"
            ? <button className={`${big} bg-band text-band-ink hover:bg-band-2`} onClick={() => pinFor(t("ret_approve"), async (pin) => {
                const r = await approveReturnAssisted(businessId, ret.period, pin);
                if ("ok" in r && r.queued) toast.info(t("ret_queued"));
                return r;
              })}><Lock className="size-5" />{t("ret_approve")}</button>
            : <p className="font-medium text-safe">{t(`ret_${ret.status}`)}{ret.simRef ? ` · ${ret.simRef}` : ""}</p>}
          {ret.simRef && <SimBadge />}
        </section>
      )}
      {modal && <PinModal title={modal.title} demoPin={demoPin} onClose={() => setModal(null)} onPin={modal.run} />}
    </div>
  );
}

function BillRow({ b, businessId, onConfirm }: { b: Bill; businessId: string; onConfirm: () => void }) {
  const t = useTranslations("janai");
  const router = useRouter();
  const [v, setV] = useState("");
  const [pending, start] = useTransition();
  return (
    <li className="space-y-3 rounded-[20px] bg-card p-5 ring-1 ring-line">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0"><span className="block truncate font-semibold">{b.party}</span><span className="mono text-[0.82rem] text-ink-3">{b.no} · {b.date}</span></span>
        <span className="amount text-[1.2rem]">{b.total}</span>
      </div>
      {b.issues.map((i, n) => <p key={n} className="flex gap-2 rounded-xl bg-risk-soft px-3 py-2 text-[0.92rem] text-risk"><AlertTriangle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />{i}</p>)}
      {b.field ? (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); start(async () => {
          const r = await setBillField(businessId, b.id, b.field!, v);
          if ("ok" in r) { setV(""); router.refresh(); } else toast.error(t(`err_${r.error}`));
        }); }}>
          <label className="sr-only" htmlFor={`f-${b.id}`}>{b.fieldLabel}</label>
          <input id={`f-${b.id}`} value={v} onChange={(e) => setV(e.target.value)} placeholder={b.fieldLabel} className="h-12 min-w-0 flex-1 rounded-full bg-ground px-4 ring-1 ring-line outline-none focus:ring-2 focus:ring-ink" />
          <button disabled={pending || !v.trim()} className="press rounded-full bg-band px-5 font-medium text-band-ink disabled:opacity-50">{t("save")}</button>
        </form>
      ) : (
        <button onClick={onConfirm} className={`${big} bg-safe text-white hover:brightness-110`}><CheckCircle2 className="size-5" />{t("confirm_btn")}</button>
      )}
    </li>
  );
}
