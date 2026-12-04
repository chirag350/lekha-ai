"use client";
import { Check, ExternalLink, FileText, Loader2, Mic } from "lucide-react";
import { LogoMark } from "@/components/brand";
import type { InBody, Outbound } from "@/channels/types";

const fileUrl = (path: string) => `/api/files/${path}`;
const TOKEN = /(\*[^*\n]+\*|_[^_\n]+_|https?:\/\/[^\s]+)/g;

/** WhatsApp-style *bold*, _italic_ and links, without HTML injection. With `reveal`, a new reply inks in word by word. */
function Rich({ text, reveal = false, delay = 0 }: { text: string; reveal?: boolean; delay?: number }) {
  const total = text.split(/\s+/).length;
  const gap = Math.min(28, 900 / Math.max(total, 1)); // long replies still finish in under a second
  let n = 0;
  const words = (s: string) => !reveal ? s : s.split(/(\s+)/).map((w, i) => /^\s*$/.test(w) ? w
    : <span key={i} className="ink-in" style={{ animationDelay: `${Math.round(delay + n++ * gap)}ms` }}>{w}</span>);
  return <>{text.split(TOKEN).map((p, i) => {
    if (/^https?:\/\//.test(p)) return <a key={i} href={p} target="_blank" rel="noreferrer" className="break-all text-blue underline">{p}</a>;
    if (p.length > 2 && p.startsWith("*") && p.endsWith("*")) return <strong key={i}>{words(p.slice(1, -1))}</strong>;
    if (p.length > 2 && p.startsWith("_") && p.endsWith("_")) return <em key={i} className="text-ink-2">{words(p.slice(1, -1))}</em>;
    return <span key={i}>{words(p)}</span>;
  })}</>;
}

/** Lekha's side of the conversation: the mark, then the message. */
export function Lekha({ children }: { children: React.ReactNode }) {
  return <div className="flex max-w-[92%] items-start gap-2"><LogoMark size={28} className="mt-0.5 shrink-0" /><div className="min-w-0">{children}</div></div>;
}

/** The person's own message. Photos show as pictures and voice notes can be played back. */
export function InBubble({ body, titles, preview, faded }: { body: InBody; titles: Map<string, string>; preview?: string; faded?: boolean }) {
  const media = body.media;
  const src = preview ?? (media?.id ? fileUrl(media.id) : null);
  const box = `max-w-[82%] rounded-2xl rounded-tr-md bg-band text-band-ink transition-opacity ${faded ? "opacity-70" : ""}`;
  if (media && src && media.mime?.startsWith("image/"))
    // eslint-disable-next-line @next/next/no-img-element
    return <a href={src} target="_blank" rel="noreferrer" className={`${box} block p-1`}><img src={src} alt={media.filename ?? ""} className="max-h-52 min-h-24 min-w-24 rounded-xl object-cover" /></a>;
  if (media && src && media.mime?.startsWith("audio/"))
    return <div className={`${box} flex items-center gap-2 p-1.5 pl-3`}><Mic className="size-4 shrink-0 text-mark" /><audio controls src={src} className="h-9 w-52 max-w-full" /></div>;
  const label = body.buttonId ? titles.get(body.buttonId) : media ? media.filename ?? body.kind : body.text;
  return (
    <div className={`${box} flex items-center gap-2 whitespace-pre-wrap break-words px-4 py-2.5 text-[0.95rem]`}>
      {media && <FileText className="size-4 shrink-0 text-mark" strokeWidth={1.75} />}
      {label ?? <Check className="size-4" />}
    </div>
  );
}

export function OutBubble({ body, onButton, disabled, picked, reveal, delay }:
  { body: Outbound; onButton: (id: string, title: string) => void; disabled: boolean; picked: string | null; reveal: boolean; delay: number }) {
  const box = "w-fit max-w-full whitespace-pre-wrap break-words rounded-2xl rounded-tl-md bg-ground px-4 py-2.5 text-[0.95rem] leading-snug";
  const rich = (text: string) => <Rich text={text} reveal={reveal} delay={delay} />;
  switch (body.type) {
    case "text": return <div className={box}>{rich(body.text)}</div>;
    case "contact_request": return null;
    case "card":
    case "buttons":
      return (
        <div className="w-fit max-w-full overflow-hidden rounded-2xl rounded-tl-md bg-ground">
          <div className="whitespace-pre-wrap break-words px-4 py-2.5 text-[0.95rem] leading-snug">{rich(body.text)}</div>
          <div className="flex flex-wrap gap-2 px-3 pb-3 pt-1">{body.buttons.map((b, i) => (
            <button key={b.id} type="button" onClick={() => onButton(b.id, b.title)} disabled={disabled}
              className={`press inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-[0.92rem] font-medium disabled:cursor-default ${picked === b.id ? "" : "disabled:opacity-50"} ${i === 0 ? "bg-band text-band-ink hover:bg-band-2" : "bg-card text-ink ring-1 ring-line-strong hover:ring-ink-3"}`}>
              {picked === b.id && <Loader2 className="size-4 animate-spin" />}{b.title}
            </button>
          ))}</div>
        </div>
      );
    case "list":
      return (
        <div className="w-full overflow-hidden rounded-2xl rounded-tl-md bg-ground">
          <div className="px-4 py-2.5 text-[0.95rem] font-medium">{rich(body.text)}</div>
          <div className="mx-2 mb-2 overflow-hidden rounded-xl bg-card ring-1 ring-line">{body.sections.flatMap((s) => s.rows).map((r) => (
            <button key={r.id} type="button" onClick={() => onButton(r.id, r.title)} disabled={disabled}
              className={`flex min-h-11 w-full items-center gap-2 border-b border-line px-3.5 py-2 text-left transition-colors duration-150 last:border-0 enabled:hover:bg-ground ${picked === r.id ? "bg-mark-soft" : "disabled:opacity-60"}`}>
              <span className="min-w-0 flex-1"><span className="block text-[0.93rem] font-semibold">{r.title}</span>{r.description && <span className="block text-[0.8rem] text-ink-3">{r.description}</span>}</span>
              {picked === r.id && <Loader2 className="size-4 shrink-0 animate-spin" />}
            </button>
          ))}</div>
        </div>
      );
    case "link":
      return (
        <div className={box}>{rich(body.text)}
          <a href={body.url} target="_blank" rel="noreferrer" className="press mt-2.5 flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-band px-3 font-medium text-band-ink hover:bg-band-2"><ExternalLink className="size-4" />{body.label}</a>
        </div>
      );
    case "document":
      return (
        <a href={fileUrl(body.filePath)} target="_blank" rel="noreferrer" className={`${box} flex items-center gap-2`}>
          <FileText className="size-6 shrink-0 text-risk" /><span className="min-w-0"><span className="block font-medium">{body.filename}</span>{body.caption && <span className="text-[0.85rem] text-ink-2">{body.caption}</span>}</span>
        </a>
      );
    case "image":
      // eslint-disable-next-line @next/next/no-img-element
      return <div className={`${box} p-1.5`}><img src={fileUrl(body.filePath)} alt={body.caption ?? ""} className="max-h-60 rounded-lg" />{body.caption && <div className="break-all px-2 py-1 text-[0.8rem]">{body.caption}</div>}</div>;
    case "audio": return <div className={`${box} p-2`}><audio controls src={fileUrl(body.filePath)} className="h-10 w-56 max-w-full" /></div>;
  }
}
