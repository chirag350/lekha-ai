"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowRight, ArrowUp, FileText, MessageCircleQuestion, Mic, Paperclip, RotateCcw, Trash2 } from "lucide-react";
import { LogoMark } from "@/components/brand";
import type { InBody, Outbound } from "@/channels/types";
import { InBubble, Lekha, OutBubble } from "./Bubbles";
import { Thinking } from "./Thinking";
import { useChat } from "./useChat";
import { useRecorder } from "./useRecorder";

type Suggestion = { label: string; text?: string; sample?: string };

const ACCEPT = /^(image\/|application\/(pdf|json))/;
const enter = (delayMs: number) => ({ initial: { opacity: 0, y: 12, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: 0.28, delay: delayMs / 1000, ease: [0.16, 1, 0.3, 1] as const } });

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
  const { rows, loaded, draft, work, waiting, fresh, send } = useChat();
  const [text, setText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [away, setAway] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const atBottom = useRef(true);
  const lastTop = useRef(0);

  // "Ask Lekha about this" elsewhere in the app leaves a question to put in the box (the person still sends it).
  useEffect(() => {
    if (variant !== "panel") return;
    const take = () => { const w = window as { __lekhaAsk?: string | null }; if (w.__lekhaAsk) { setText(w.__lekhaAsk); w.__lekhaAsk = null; } };
    take();
    window.addEventListener("lekha:ask", take);
    return () => window.removeEventListener("lekha:ask", take);
  }, [variant]);

  const toast = async (key: "mic_blocked" | "error") => (await import("sonner")).toast.error(t(key));
  const recorder = useRecorder((file) => void send({ file }), () => void toast("mic_blocked"));
  const busy = !!work || waiting;
  const locked = !!work; // one message at a time, so Lekha's questions are answered in order

  const titles = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of rows) if (r.dir === "out") {
      const b = r.body as Outbound;
      if (b.type === "buttons" || b.type === "card") b.buttons.forEach((x) => m.set(x.id, x.title));
      if (b.type === "list") b.sections.forEach((s) => s.rows.forEach((x) => m.set(x.id, x.title)));
    }
    return m;
  }, [rows]);

  // Follow new messages only while the reader is at the bottom; never yank them away from what they are reading.
  const toBottom = (behavior: ScrollBehavior = "smooth") => { const el = scroller.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior }); };
  useEffect(() => {
    const el = content.current;
    if (!el) return;
    let first = true;
    const ro = new ResizeObserver(() => { if (atBottom.current) { toBottom(first ? "instant" : "smooth"); first = el.childElementCount === 0; } });
    ro.observe(el);
    return () => ro.disconnect();
  }, [loaded]);

  // Only scrolling up stops the following; our own smooth scroll is still short of the bottom while it runs.
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 80) { atBottom.current = true; setAway(false); }
    else if (el.scrollTop < lastTop.current - 4) { atBottom.current = false; setAway(true); }
    lastTop.current = el.scrollTop;
  };

  const post = (payload: Parameters<typeof send>[0], label?: string) => {
    atBottom.current = true; // after you send, always show the reply
    setAway(false);
    requestAnimationFrame(() => toBottom());
    return send(payload, label);
  };
  const sendSample = async (name: string) => {
    const res = await fetch(`/samples/${name}`).catch(() => null);
    if (!res?.ok) return void toast("error");
    void post({ file: new File([await res.blob()], name, { type: "application/pdf" }) });
  };
  const attach = (file: File | null | undefined) => { if (file && !locked) void post({ file }); };
  // Enter while composing Hindi or Kannada picks a word; it must not send (see onKeyDown).
  const submit = () => {
    const value = text.trim();
    if (!value || locked) return;
    setText("");
    void post({ text: value });
  };

  const panel = variant === "panel";
  const pick = (x: Suggestion) => (x.sample ? sendSample(x.sample) : post({ text: x.text ?? x.label }));
  const sampleChips: Suggestion[] = samples ? [{ label: t("sample1"), sample: "sample-purchase-bill.pdf" }, { label: t("sample2"), sample: "sample-sale-bill.pdf" }] : [];
  const empty = loaded && rows.length === 0 && !draft;
  const steps = work?.steps ?? ["working" as const];
  const stepNow = steps[steps.length - 1];

  return (
    <div className={`relative flex ${height} flex-col overflow-hidden ${panel ? "" : "rounded-[24px] bg-card shadow-[var(--shadow)] ring-1 ring-line"}`}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false); }}
      onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f && ACCEPT.test(f.type)) attach(f); }}>
      {dragging && <div className="pointer-events-none absolute inset-2 z-20 grid place-items-center rounded-[20px] border-2 border-dashed border-ink bg-mark-soft/90 text-[1.05rem] font-semibold">{t("drop")}</div>}
      {!panel && (
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <LogoMark size={34} />
          <div className="min-w-0 flex-1 leading-tight"><div className="font-semibold">{tp("name")}</div><div className="truncate text-[0.8rem] text-ink-3">{tp("status")}</div></div>
          <Status busy={busy} typing={tp("typing")} ready={tc("ready")} />
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <div ref={scroller} tabIndex={0} onScroll={onScroll}
          className="h-full overflow-y-auto overscroll-contain px-3 py-4 outline-none sm:px-4">
          {!loaded && (
            <div className="flex h-full flex-col justify-end gap-3" aria-hidden="true">
              {["w-3/5", "ml-auto w-2/5", "w-4/5"].map((w) => <div key={w} className={`h-11 animate-pulse rounded-2xl bg-ground ${w}`} />)}
            </div>
          )}
          {empty && (
            // Lekha opens the conversation, so the chat never starts blank. Nothing is stored until you send something.
            <div className="flex min-h-full flex-col justify-end gap-5 pb-1">
              <motion.div {...enter(0)}><Lekha><div className="rounded-2xl rounded-tl-md bg-ground px-4 py-3 text-[0.98rem] leading-snug">{intro ?? t("intro")}</div></Lekha></motion.div>
              <ul className="space-y-2 pl-9">
                {[...sampleChips, ...suggestions].map((x, i) => (
                  <motion.li key={x.label} {...enter(120 + i * 70)}>
                    <button type="button" onClick={() => pick(x)} disabled={locked}
                      className="press group flex min-h-12 w-full items-center gap-3 rounded-2xl bg-card px-4 py-2.5 text-left text-[0.95rem] ring-1 ring-line hover:ring-ink-3 disabled:opacity-50">
                      {x.sample ? <FileText className="size-[18px] shrink-0 text-ink-2" strokeWidth={1.75} /> : <MessageCircleQuestion className="size-[18px] shrink-0 text-ink-2" strokeWidth={1.75} />}
                      <span className="flex-1">{x.label}</span>
                      <ArrowRight className="size-4 shrink-0 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
          <div ref={content} className="space-y-3">
            {rows.length > 0 && (
              <div className="space-y-3" aria-live="polite" aria-relevant="additions">
                {rows.map((r) => {
                  if (r.dir === "out" && (r.body as Outbound).type === "contact_request") return null;
                  const delay = fresh.get(r.id);
                  return (
                    <motion.div key={r.id} {...(delay === undefined || r.dir === "in" ? { initial: false } : enter(delay))}
                      className={`flex ${r.dir === "in" ? "justify-end" : "origin-top-left justify-start"}`}>
                      {r.dir === "in" ? <InBubble body={r.body as InBody} titles={titles} />
                        : <Lekha><OutBubble body={r.body as Outbound} disabled={locked} picked={work?.picked ?? null} reveal={delay !== undefined} delay={delay ?? 0}
                            onButton={(buttonId, title) => void post({ buttonId }, title)} /></Lekha>}
                    </motion.div>
                  );
                })}
              </div>
            )}
            {draft && (
              <motion.div {...enter(0)} className="flex origin-bottom-right flex-col items-end gap-1">
                <InBubble body={draft.body} titles={titles} preview={draft.preview} faded />
                {draft.failed && (
                  <button type="button" onClick={() => void post(draft.payload, draft.body.text ?? undefined)} disabled={locked}
                    className="inline-flex min-h-8 items-center gap-1.5 text-[0.8rem] font-medium text-risk"><RotateCcw className="size-3.5" />{t("not_sent")} · {t("retry")}</button>
                )}
              </motion.div>
            )}
            {busy && <Thinking steps={steps} scan={!!work?.scan && (stepNow === "reading" || stepNow === "checking" || stepNow === "working")} />}
          </div>
        </div>
        {away && (
          <button type="button" onClick={() => { atBottom.current = true; setAway(false); toBottom(); }}
            className="press absolute bottom-2 left-1/2 inline-flex min-h-9 -translate-x-1/2 items-center gap-1.5 rounded-full bg-band px-3.5 text-[0.82rem] font-medium text-band-ink shadow-[var(--shadow)]">
            <ArrowDown className="size-3.5" />{t("latest")}
          </button>
        )}
      </div>

      {!empty && sampleChips.length > 0 && (
        <div className="flex shrink-0 gap-2 overflow-x-auto px-3 pt-2">
          {sampleChips.map((x) => (
            <button key={x.label} type="button" onClick={() => pick(x)} disabled={locked}
              className="press inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-card px-3.5 text-[0.85rem] font-medium ring-1 ring-line-strong hover:ring-ink-3 disabled:opacity-50">
              <FileText className="size-3.5 text-ink-2" />{x.label}
            </button>
          ))}
        </div>
      )}

      <form className="px-3 pb-2 pt-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        {recorder.seconds !== null ? (
          <div className="flex items-center gap-2 rounded-[26px] bg-card p-1.5 ring-2 ring-risk">
            <button type="button" onClick={() => recorder.stop(false)} aria-label={t("cancel_rec")} title={t("cancel_rec")} className="grid size-10 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-ground"><Trash2 className="size-5" /></button>
            <span className="size-2.5 shrink-0 animate-pulse rounded-full bg-risk" />
            <span className="tnum text-[0.9rem] font-medium" aria-label={t("recording")}>0:{String(recorder.seconds).padStart(2, "0")}</span>
            <span className="speak flex h-6 flex-1 items-center justify-center gap-[3px] overflow-hidden" aria-hidden="true">
              {Array.from({ length: 22 }, (_, i) => <span key={i} className="h-full w-[3px] rounded-full bg-ink" style={{ animationDelay: `${(i % 7) * 0.11}s` }} />)}
            </span>
            <button type="button" onClick={() => recorder.stop(true)} aria-label={t("send_rec")} title={t("send_rec")} className="press grid size-10 shrink-0 place-items-center rounded-full bg-band text-band-ink"><ArrowUp className="size-5" /></button>
          </div>
        ) : (
          <div className="flex items-end gap-1 rounded-[26px] bg-card p-1.5 ring-1 ring-line-strong transition-shadow duration-150 focus-within:ring-2 focus-within:ring-ink">
            <button type="button" onClick={() => fileInput.current?.click()} disabled={locked} aria-label={t("attach")} title={t("attach")} className="grid size-10 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-ground hover:text-ink disabled:opacity-40"><Paperclip className="size-5" /></button>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder={t("placeholder")} aria-label={t("placeholder")} maxLength={2000}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
              onPaste={(e) => { const f = e.clipboardData.files[0]; if (f && ACCEPT.test(f.type)) { e.preventDefault(); attach(f); } }}
              className="chat-input field-sizing-content max-h-32 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-1 py-2 text-[1rem] outline-none placeholder:text-ink-3" />
            <input ref={fileInput} type="file" accept="image/*,application/pdf,.json" className="hidden"
              onChange={(e) => { attach(e.target.files?.[0]); e.target.value = ""; }} />
            {text.trim() ? (
              <button type="submit" disabled={locked} aria-label={t("send")} className="press grid size-10 shrink-0 place-items-center rounded-full bg-band text-band-ink hover:bg-band-2 disabled:opacity-40"><ArrowUp className="size-5" /></button>
            ) : (
              <button type="button" onClick={() => void recorder.start()} disabled={locked} aria-label={t("record")} title={t("record")}
                className="press grid size-10 shrink-0 place-items-center rounded-full bg-mark text-ink hover:brightness-95 disabled:opacity-40"><Mic className="size-5" /></button>
            )}
          </div>
        )}
      </form>
      <p className="px-4 pb-3 text-center text-[0.75rem] text-ink-3">{t("private")}</p>
    </div>
  );
}

function Status({ busy, typing, ready }: { busy: boolean; typing: string; ready: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.78rem] font-medium transition-colors duration-200 ${busy ? "bg-mark-soft text-ink" : "bg-safe-soft text-safe"}`}>
      <span className={`size-1.5 rounded-full ${busy ? "animate-pulse bg-amber-bright" : "bg-safe"}`} />{busy ? typing : ready}
    </span>
  );
}
