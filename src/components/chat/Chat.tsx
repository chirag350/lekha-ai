"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUp, ExternalLink, FileText, Loader2, Mic, Paperclip, Square } from "lucide-react";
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

export function Chat({ samples = true, height = "h-[620px]" }: { samples?: boolean; height?: string }) {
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
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" }); }, [rows, busy]);

  const send = useCallback(async (payload: { text?: string; buttonId?: string; file?: File }) => {
    const fd = new FormData();
    fd.set("lang", locale);
    if (payload.text) fd.set("text", payload.text);
    if (payload.buttonId) fd.set("buttonId", payload.buttonId);
    if (payload.file) fd.set("file", payload.file);
    setBusy(true);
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

  return (
    <div className={`flex ${height} flex-col overflow-hidden rounded-2xl bg-ground shadow-[var(--shadow-lg)] ring-1 ring-line`}>
      <div className="band flex items-center gap-3 px-4 py-3">
        <LogoMark size={32} />
        <div className="min-w-0 flex-1 leading-tight"><div className="font-semibold">{tp("name")}</div><div className="truncate text-[0.8rem] text-band-ink/70">{tp("status")}</div></div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.78rem] ${busy ? "bg-amber-bright/20 text-amber-bright" : "bg-white/10 text-band-ink/80"}`}>
          <span className={`size-1.5 rounded-full ${busy ? "animate-pulse bg-amber-bright" : "bg-[#3ddc84]"}`} />{busy ? tp("typing") : tc("ready")}
        </span>
      </div>

      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-4" aria-live="polite" aria-relevant="additions">
        {loaded && rows.length === 0 && (
          // A first message from Lekha, so the chat never opens empty. Not stored until the visitor replies.
          <Lekha><div className="rounded-xl border border-line bg-card px-3.5 py-2.5 text-[0.95rem] leading-snug">{t("intro")}</div></Lekha>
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
          <Lekha><div className="flex w-fit gap-1 rounded-xl border border-line bg-card px-3.5 py-3.5">{[0, 1, 2].map((i) =>
            <motion.span key={i} className="size-1.5 rounded-full bg-ink-3" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }} />)}</div></Lekha>
        )}
      </div>

      {samples && (
        <div className="flex gap-2 overflow-x-auto border-t border-line px-3 pb-1 pt-3">
          {[["sample-purchase-bill.pdf", t("sample1")], ["sample-sale-bill.pdf", t("sample2")]].map(([f, label]) => (
            <button key={f} onClick={() => sendSample(f)} disabled={busy}
              className="press inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-line-strong bg-card px-3.5 text-[0.9rem] font-medium hover:border-ink-3 disabled:opacity-50">
              <FileText className="size-4 text-band" />{label}
            </button>
          ))}
        </div>
      )}

      <form className="flex items-end gap-2 px-3 pb-3 pt-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { send({ text: text.trim() }); setText(""); } }}>
        <div className="flex flex-1 items-end rounded-xl border border-line-strong bg-card px-1.5 focus-within:border-blue">
          <button type="button" onClick={() => fileInput.current?.click()} aria-label={t("attach")} className="grid size-11 shrink-0 place-items-center text-ink-3 hover:text-ink"><Paperclip className="size-5" /></button>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder={t("placeholder")} aria-label={t("placeholder")}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent py-2.5 pr-2 outline-none placeholder:text-ink-3" />
          <input ref={fileInput} type="file" accept="image/*,application/pdf,.json" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) send({ file: f }); e.target.value = ""; }} />
        </div>
        {text.trim() ? (
          <button type="submit" aria-label={t("send")} className="press grid size-11 shrink-0 place-items-center rounded-xl bg-band text-band-ink hover:bg-band-2"><ArrowUp className="size-5" /></button>
        ) : (
          <button type="button" onClick={toggleRecord} aria-label={recording ? t("stop") : t("record")}
            className={`press grid size-11 shrink-0 place-items-center rounded-xl text-white ${recording ? "animate-pulse bg-risk" : "bg-band hover:bg-band-2"}`}>
            {recording ? <Square className="size-4 fill-white" /> : <Mic className="size-5" />}
          </button>
        )}
      </form>
      <p className="px-4 pb-3 text-center text-[0.78rem] text-ink-3">{t("private")}</p>
    </div>
  );
}

/** Lekha's side of the conversation: the mark, then the message — no chat bubbles. */
function Lekha({ children }: { children: React.ReactNode }) {
  return <div className="flex max-w-[92%] items-start gap-2.5"><LogoMark size={26} className="mt-1 shrink-0" /><div className="min-w-0">{children}</div></div>;
}

function InBubble({ body, titles }: { body: InBody; titles: Map<string, string> }) {
  const label = body.buttonId ? titles.get(body.buttonId) ?? "✓" : body.media ? body.media.filename ?? body.kind : body.text;
  return <div className="flex max-w-[82%] items-center gap-1.5 whitespace-pre-wrap rounded-xl bg-band px-3.5 py-2.5 text-[0.95rem] text-band-ink">{body.media && <Paperclip className="size-4 shrink-0 opacity-70" strokeWidth={1.75} />}{label}</div>;
}

function OutBubble({ body, onButton }: { body: Outbound; onButton: (id: string) => void }) {
  const box = "w-fit max-w-full whitespace-pre-wrap rounded-xl border border-line bg-card px-3.5 py-2.5 text-[0.95rem] leading-snug";
  switch (body.type) {
    case "text": return <div className={box}><Rich text={body.text} /></div>;
    case "contact_request": return null;
    case "card":
    case "buttons":
      return (
        <div className="w-fit max-w-full overflow-hidden rounded-xl border border-line bg-card">
          <div className="whitespace-pre-wrap px-3.5 py-2.5 text-[0.95rem] leading-snug"><Rich text={body.text} /></div>
          <div className="flex flex-wrap gap-2 border-t border-line px-3 py-3">{body.buttons.map((b, i) => (
            <button key={b.id} onClick={() => onButton(b.id)} className={`press min-h-10 rounded-lg px-3.5 text-[0.92rem] font-medium ${i === 0 ? "bg-band text-band-ink hover:bg-band-2" : "border border-line-strong bg-card text-ink hover:border-ink-3"}`}>{b.title}</button>
          ))}</div>
        </div>
      );
    case "list":
      return (
        <div className="w-full overflow-hidden rounded-xl border border-line bg-card">
          <div className="px-3.5 py-2.5 text-[0.95rem] font-medium"><Rich text={body.text} /></div>
          <div className="border-t border-line">{body.sections.flatMap((s) => s.rows).map((r) => (
            <button key={r.id} onClick={() => onButton(r.id)} className="flex min-h-11 w-full flex-col items-start justify-center border-b border-line px-3.5 py-2 text-left transition-colors duration-150 last:border-0 hover:bg-ground">
              <span className="text-[0.93rem] font-semibold">{r.title}</span>{r.description && <span className="text-[0.8rem] text-ink-3">{r.description}</span>}
            </button>
          ))}</div>
        </div>
      );
    case "link":
      return (
        <div className={box}><Rich text={body.text} />
          <a href={body.url} target="_blank" rel="noreferrer" className="press mt-2.5 flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-band px-3 font-medium text-band-ink hover:bg-band-2"><ExternalLink className="size-4" />{body.label}</a>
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
