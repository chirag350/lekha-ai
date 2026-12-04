"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ArrowUp, ExternalLink, FileText, Loader2, MessageCircleQuestion, Mic, Paperclip, Square } from "lucide-react";
import { LogoMark } from "@/components/brand";
import type { Outbound } from "@/channels/types";

type InBody = { kind: string; text: string | null; buttonId: string | null; media: { filename?: string; mime?: string } | null };
type Row = { id: string; dir: "in" | "out"; body: Outbound | InBody; at: string };

/** Renders WhatsApp-style *bold* and _italic_ without HTML injection. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*[^*\n]+\*|_[^_\n]+_)/g);
  return <>{parts.map((p, i) => p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <strong key={i}>{p.slice(1, -1)}</strong>
    : p.startsWith("_") && p.endsWith("_") && p.length > 2 ? <em key={i} className="text-ink-2">{p.slice(1, -1)}</em> : <span key={i}>{p}</span>)}</>;
}

const fileUrl = (path: string) => `/api/files/${path}`;

type Suggestion = { label: string; text?: string; sample?: string };

/**
 * Lekha's chat, the same engine as WhatsApp.
 * variant "card": a self-contained card with its own header (landing page).
 * variant "panel": just the conversation and the message box, for the Ask Lekha panel.
 */
export function Chat({ samples = true, height = "h-[620px]", variant = "card", intro, suggestions = [] }:
  { samples?: boolean; height?: string; variant?: "card" | "panel"; intro?: string; suggestions?: Suggestion[] }) {
  const t = useTranslations("try");
  const tp = useTranslations("phone");
  const tc = useTranslations("chat");
  const locale = useLocale();
  const [rows, setRows] = useState<Row[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const lastAt = useRef<string | null>(null);
  const waitingSince = useRef<number>(0);

  const titles = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of rows) if (r.dir === "out") {
      const b = r.body as Outbound;
      if (b.type === "buttons" || b.type === "card") b.buttons.forEach((x) => m.set(x.id, x.title));
      if (b.type === "list") b.sections.forEach((s) => s.rows.forEach((x) => m.set(x.id, x.title)));
    }
    return m;
  }, [rows]);

  const poll = useCallback(async () => {
    const res = await fetch(`/api/chat${lastAt.current ? `?after=${encodeURIComponent(lastAt.current)}` : ""}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as { messages: Row[] };
    if (data.messages.length) {
      lastAt.current = data.messages[data.messages.length - 1].at;
      setRows((r) => { const seen = new Set(r.map((x) => x.id)); return [...r, ...data.messages.filter((m) => !seen.has(m.id))]; });
      if (data.messages.some((m) => m.dir === "out")) setBusy(false);
    }
    setLoaded(true);
  }, []);

  useEffect(() => { poll(); }, [poll]);
  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return;
      if (busy || Date.now() - waitingSince.current < 90_000) poll();
    }, busy ? 1200 : 4000);
    return () => clearInterval(id);
  }, [busy, poll]);
  // Follow new messages only while the reader is at the bottom; never yank them away from what they are reading.
  const atBottom = useRef(true);
  useEffect(() => {
    const el = scroller.current;
    if (el && atBottom.current) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [rows, busy]);

  const send = useCallback(async (payload: { text?: string; buttonId?: string; file?: File }) => {
    const fd = new FormData();
    fd.set("lang", locale);
    if (payload.text) fd.set("text", payload.text);
    if (payload.buttonId) fd.set("buttonId", payload.buttonId);
    if (payload.file) fd.set("file", payload.file);
    setBusy(true);
    atBottom.current = true; // after you send, always show the reply
    waitingSince.current = Date.now();
    const res = await fetch("/api/chat", { method: "POST", body: fd }).catch(() => null);
    if (!res || !res.ok) {
      setBusy(false);
      const { toast } = await import("sonner");
      toast.error(res?.status === 429 ? t("slow") : t("error"));
      return;
    }
    poll();
  }, [locale, poll, t]);

  const sendSample = async (name: string) => {
    const blob = await (await fetch(`/samples/${name}`)).blob();
    send({ file: new File([blob], name, { type: "application/pdf" }) });
  };

  const toggleRecord = async () => {
    if (recording) { rec.current?.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const r = new MediaRecorder(stream, { mimeType: mime });
      const chunks: BlobPart[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((x) => x.stop());
        setRecording(false);
        send({ file: new File([new Blob(chunks, { type: mime })], `voice.${mime.includes("webm") ? "webm" : "m4a"}`, { type: mime }) });
      };
      rec.current = r; r.start(); setRecording(true);
      setTimeout(() => r.state === "recording" && r.stop(), 28_000);
    } catch { /* microphone blocked */ }
  };

  const panel = variant === "panel";
  const pick = (x: Suggestion) => (x.sample ? sendSample(x.sample) : send({ text: x.text ?? x.label }));
  const sampleChips: Suggestion[] = samples ? [{ label: t("sample1"), sample: "sample-purchase-bill.pdf" }, { label: t("sample2"), sample: "sample-sale-bill.pdf" }] : [];
  const empty = loaded && rows.length === 0;

  return (
    <div className={`flex ${height} flex-col overflow-hidden ${panel ? "" : "rounded-[24px] bg-card shadow-[var(--shadow)] ring-1 ring-line"}`}>
      {!panel && (
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <LogoMark size={34} />
          <div className="min-w-0 flex-1 leading-tight"><div className="font-semibold">{tp("name")}</div><div className="truncate text-[0.8rem] text-ink-3">{tp("status")}</div></div>
          <Status busy={busy} typing={tp("typing")} ready={tc("ready")} />
        </div>
      )}

      <div ref={scroller} tabIndex={0} onScroll={(e) => { const el = e.currentTarget; atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; }}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-4 outline-none sm:px-4" aria-live="polite" aria-relevant="additions">
        {empty && (
          // Lekha opens the conversation, so the chat never starts blank. Nothing is stored until you send something.
          <div className="flex min-h-full flex-col justify-end gap-5 pb-1">
            <Lekha><div className="rounded-2xl rounded-tl-md bg-ground px-4 py-3 text-[0.98rem] leading-snug">{intro ?? t("intro")}</div></Lekha>
            {(suggestions.length > 0 || sampleChips.length > 0) && (
              <ul className="space-y-2 pl-9">
                {[...sampleChips, ...suggestions].map((x) => (
                  <li key={x.label}>
                    <button type="button" onClick={() => pick(x)} disabled={busy}
                      className="press group flex min-h-12 w-full items-center gap-3 rounded-2xl bg-card px-4 py-2.5 text-left text-[0.95rem] ring-1 ring-line hover:ring-ink-3 disabled:opacity-50">
                      {x.sample ? <FileText className="size-[18px] shrink-0 text-ink-2" strokeWidth={1.75} /> : <MessageCircleQuestion className="size-[18px] shrink-0 text-ink-2" strokeWidth={1.75} />}
                      <span className="flex-1">{x.label}</span>
                      <ArrowRight className="size-4 shrink-0 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <AnimatePresence initial={false}>
          {rows.map((r) => (
            <motion.div key={r.id} layout="position" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`flex ${r.dir === "in" ? "justify-end" : "justify-start"}`}>
              {r.dir === "in" ? <InBubble body={r.body as InBody} titles={titles} /> : <Lekha><OutBubble body={r.body as Outbound} onButton={(id) => send({ buttonId: id })} /></Lekha>}
            </motion.div>
          ))}
        </AnimatePresence>
        {busy && (
          <Lekha><div className="flex w-fit gap-1 rounded-2xl rounded-tl-md bg-ground px-4 py-3.5">{[0, 1, 2].map((i) =>
            <motion.span key={i} className="size-1.5 rounded-full bg-ink-3" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }} />)}</div></Lekha>
        )}
      </div>

      {!empty && sampleChips.length > 0 && (
        <div className="flex gap-2 overflow-x-auto px-3 pt-2">
          {sampleChips.map((x) => (
            <button key={x.label} onClick={() => pick(x)} disabled={busy}
              className="press inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-card px-3.5 text-[0.85rem] font-medium ring-1 ring-line-strong hover:ring-ink-3 disabled:opacity-50">
              <FileText className="size-3.5 text-ink-2" />{x.label}
            </button>
          ))}
        </div>
      )}

      <form className="px-3 pb-2 pt-3" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { send({ text: text.trim() }); setText(""); } }}>
        <div className="flex items-end gap-1 rounded-[26px] bg-card p-1.5 ring-1 ring-line-strong transition-shadow duration-150 focus-within:ring-2 focus-within:ring-ink">
          <button type="button" onClick={() => fileInput.current?.click()} aria-label={t("attach")} title={t("attach")} className="grid size-10 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-ground hover:text-ink"><Paperclip className="size-5" /></button>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder={t("placeholder")} aria-label={t("placeholder")}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-[1rem] outline-none placeholder:text-ink-3" />
          <input ref={fileInput} type="file" accept="image/*,application/pdf,.json" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) send({ file: f }); e.target.value = ""; }} />
          {text.trim() ? (
            <button type="submit" aria-label={t("send")} className="press grid size-10 shrink-0 place-items-center rounded-full bg-band text-band-ink hover:bg-band-2"><ArrowUp className="size-5" /></button>
          ) : (
            <button type="button" onClick={toggleRecord} aria-label={recording ? t("stop") : t("record")} title={recording ? t("stop") : t("record")}
              className={`press grid size-10 shrink-0 place-items-center rounded-full ${recording ? "animate-pulse bg-risk text-white" : "bg-mark text-ink hover:brightness-95"}`}>
              {recording ? <Square className="size-4 fill-white" /> : <Mic className="size-5" />}
            </button>
          )}
        </div>
      </form>
      <p className="px-4 pb-3 text-center text-[0.75rem] text-ink-3">{t("private")}</p>
    </div>
  );
}

function Status({ busy, typing, ready }: { busy: boolean; typing: string; ready: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.78rem] font-medium ${busy ? "bg-mark-soft text-ink" : "bg-safe-soft text-safe"}`}>
      <span className={`size-1.5 rounded-full ${busy ? "animate-pulse bg-amber-bright" : "bg-safe"}`} />{busy ? typing : ready}
    </span>
  );
}

/** Lekha's side of the conversation: the mark, then the message. */
function Lekha({ children }: { children: React.ReactNode }) {
  return <div className="flex max-w-[92%] items-start gap-2"><LogoMark size={28} className="mt-0.5 shrink-0" /><div className="min-w-0">{children}</div></div>;
}

function InBubble({ body, titles }: { body: InBody; titles: Map<string, string> }) {
  const label = body.buttonId ? titles.get(body.buttonId) ?? "✓" : body.media ? body.media.filename ?? body.kind : body.text;
  return <div className="flex max-w-[82%] items-center gap-1.5 whitespace-pre-wrap rounded-2xl rounded-tr-md bg-band px-4 py-2.5 text-[0.95rem] text-band-ink">{body.media && <Paperclip className="size-4 shrink-0 opacity-70" strokeWidth={1.75} />}{label}</div>;
}

function OutBubble({ body, onButton }: { body: Outbound; onButton: (id: string) => void }) {
  const box = "w-fit max-w-full whitespace-pre-wrap rounded-2xl rounded-tl-md bg-ground px-4 py-2.5 text-[0.95rem] leading-snug";
  switch (body.type) {
    case "text": return <div className={box}><Rich text={body.text} /></div>;
    case "contact_request": return null;
    case "card":
    case "buttons":
      return (
        <div className="w-fit max-w-full overflow-hidden rounded-2xl rounded-tl-md bg-ground">
          <div className="whitespace-pre-wrap px-4 py-2.5 text-[0.95rem] leading-snug"><Rich text={body.text} /></div>
          <div className="flex flex-wrap gap-2 px-3 pb-3 pt-1">{body.buttons.map((b, i) => (
            <button key={b.id} onClick={() => onButton(b.id)} className={`press min-h-10 rounded-full px-4 text-[0.92rem] font-medium ${i === 0 ? "bg-band text-band-ink hover:bg-band-2" : "bg-card text-ink ring-1 ring-line-strong hover:ring-ink-3"}`}>{b.title}</button>
          ))}</div>
        </div>
      );
    case "list":
      return (
        <div className="w-full overflow-hidden rounded-2xl rounded-tl-md bg-ground">
          <div className="px-4 py-2.5 text-[0.95rem] font-medium"><Rich text={body.text} /></div>
          <div className="mx-2 mb-2 overflow-hidden rounded-xl bg-card ring-1 ring-line">{body.sections.flatMap((s) => s.rows).map((r) => (
            <button key={r.id} onClick={() => onButton(r.id)} className="flex min-h-11 w-full flex-col items-start justify-center border-b border-line px-3.5 py-2 text-left transition-colors duration-150 last:border-0 hover:bg-ground">
              <span className="text-[0.93rem] font-semibold">{r.title}</span>{r.description && <span className="text-[0.8rem] text-ink-3">{r.description}</span>}
            </button>
          ))}</div>
        </div>
      );
    case "link":
      return (
        <div className={box}><Rich text={body.text} />
          <a href={body.url} target="_blank" rel="noreferrer" className="press mt-2.5 flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-band px-3 font-medium text-band-ink hover:bg-band-2"><ExternalLink className="size-4" />{body.label}</a>
        </div>
      );
    case "document":
      return (
        <a href={fileUrl(body.filePath)} target="_blank" rel="noreferrer" className={`${box} flex items-center gap-2`}>
          <FileText className="size-6 shrink-0 text-risk" /><span><span className="block font-medium">{body.filename}</span>{body.caption && <span className="text-[0.85rem] text-ink-2">{body.caption}</span>}</span>
        </a>
      );
    case "image":
      // eslint-disable-next-line @next/next/no-img-element
      return <div className={`${box} p-1.5`}><img src={fileUrl(body.filePath)} alt={body.caption ?? ""} className="max-h-60 rounded-lg" />{body.caption && <div className="px-2 py-1 text-[0.8rem] break-all">{body.caption}</div>}</div>;
    case "audio": return <div className={`${box} p-2`}><audio controls src={fileUrl(body.filePath)} className="h-10 w-56" /></div>;
  }
}

export function Spinner() { return <Loader2 className="size-5 animate-spin" />; }
