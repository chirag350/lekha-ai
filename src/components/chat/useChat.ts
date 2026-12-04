"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { ChatEvent, ChatRow, InBody } from "@/channels/types";
import type { Step } from "./Thinking";

export type Payload = { text?: string; buttonId?: string; file?: File };
/** Your message, on screen the moment you send it, until the saved copy arrives. */
export type Draft = { payload: Payload; body: InBody; preview?: string; failed: boolean };
type Work = { steps: Step[]; scan: boolean; picked: string | null };

const MAX_BYTES = 12 * 1024 * 1024;
const GIVE_UP_MS = 150_000;

export function useChat() {
  const t = useTranslations("try");
  const locale = useLocale();
  const [rows, setRows] = useState<ChatRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [work, setWork] = useState<Work | null>(null);
  const [waiting, setWaiting] = useState(false);
  /** Messages that arrived while the chat was open, with their entrance delay in ms. History doesn't animate. */
  const [fresh, setFresh] = useState<ReadonlyMap<string, number>>(new Map());
  const known = useRef(new Set<string>());
  const lastAt = useRef<string | null>(null);
  const busy = useRef(false);
  const polling = useRef(false);
  /** Messages whose turn this chat saw finish, so a turn with no reply doesn't look like it is still running. */
  const settled = useRef(new Set<string>());

  const add = useCallback((incoming: ChatRow[], live: boolean) => {
    const added = incoming.filter((r) => !known.current.has(r.id));
    if (!added.length) return;
    added.forEach((r) => known.current.add(r.id));
    for (const r of added) if (!lastAt.current || r.at > lastAt.current) lastAt.current = r.at;
    if (live) {
      let n = 0;
      setFresh((f) => { const next = new Map(f); for (const r of added) next.set(r.id, r.dir === "out" ? n++ * 220 : 0); return next; });
    }
    if (added.some((r) => r.dir === "in")) setDraft((d) => (d && !d.failed ? null : d));
    setRows((r) => [...r, ...added].sort((a, b) => a.at.localeCompare(b.at)));
  }, []);

  const poll = useCallback(async () => {
    if (polling.current) return;
    polling.current = true;
    try {
      const after = lastAt.current;
      const res = await fetch(`/api/chat${after ? `?after=${encodeURIComponent(after)}` : ""}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { messages: ChatRow[]; user: unknown };
      if (!data.user && known.current.size) { // "delete" erased the account
        known.current.clear(); lastAt.current = null; setRows([]); setDraft(null);
        const { toast } = await import("sonner");
        toast.success(t("erased"));
      } else add(data.messages, after !== null);
      setLoaded(true);
    } catch { /* offline: the next tick tries again */ } finally { polling.current = false; }
  }, [add, t]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void poll();
    const id = setInterval(() => { if (!document.hidden && !busy.current) void poll(); }, 4000);
    return () => clearInterval(id);
  }, [poll]);

  // Reopened or reloaded while a reply was still being written: keep showing that Lekha is at work.
  const last = rows[rows.length - 1];
  useEffect(() => {
    const left = last?.dir === "in" && !settled.current.has(last.id) ? 60_000 - (Date.now() - Date.parse(last.at)) : 0;
    setWaiting(left > 0);
    if (left <= 0) return;
    const id = setTimeout(() => setWaiting(false), left);
    return () => clearTimeout(id);
  }, [last]);

  const send = useCallback(async (payload: Payload, label?: string) => {
    if (busy.current) return false;
    const { file } = payload;
    if (file && file.size > MAX_BYTES) { const { toast } = await import("sonner"); toast.error(t("too_big")); return false; }
    busy.current = true;
    const preview = file ? URL.createObjectURL(file) : undefined;
    const kind = !file ? "text" : file.type.startsWith("audio/") ? "audio" : file.type.startsWith("image/") ? "image" : "document";
    setDraft({ payload, preview, failed: false, body: { kind, text: payload.text ?? label ?? null, buttonId: null, media: file ? { filename: file.name, mime: file.type } : null } });
    setWork({ steps: ["sending"], scan: kind === "image" || kind === "document", picked: payload.buttonId ?? null });
    const step = (s: Step) => setWork((w) => w && w.steps[w.steps.length - 1] !== s ? { ...w, steps: [...w.steps, s] } : w);
    let accepted = false;
    try {
      const fd = new FormData();
      fd.set("lang", locale);
      if (payload.text) fd.set("text", payload.text);
      if (payload.buttonId) fd.set("buttonId", payload.buttonId);
      if (file) fd.set("file", file);
      const res = await fetch("/api/chat", { method: "POST", body: fd, signal: AbortSignal.timeout(GIVE_UP_MS) });
      if (!res.ok || !res.body) {
        const { toast } = await import("sonner");
        toast.error(t(res.status === 429 ? "slow" : res.status === 413 ? "too_big" : "error"));
        throw new Error(`chat ${res.status}`);
      }
      accepted = true;
      step("working");
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (buffer + value).split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const e = JSON.parse(line) as ChatEvent;
          if (e.t === "stage") step(e.stage);
          else if (e.t === "rows") add(e.rows, true);
          if (e.t === "rows") e.rows.forEach((r) => r.dir === "in" && settled.current.add(r.id));
        }
      }
    } catch (e) {
      console.warn(e);
      // Once the server has the message it keeps working, so only a message that never got there is "not sent".
      if (!accepted) setDraft((d) => d && { ...d, failed: true });
    }
    await poll();
    if (accepted) setDraft(null);
    busy.current = false;
    setWork(null);
    return accepted;
  }, [add, locale, poll, t]);

  // Free the local preview once its draft is gone.
  const preview = draft?.preview;
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  return { rows, loaded, draft, work, waiting, fresh, send };
}
