"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const MAX_SECONDS = 28;

/** A voice note: tap to start, then send it or throw it away. */
export function useRecorder(onDone: (file: File) => void, onBlocked: () => void) {
  const [seconds, setSeconds] = useState<number | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const keep = useRef(true);
  const recording = seconds !== null;

  const stop = useCallback((send: boolean) => {
    keep.current = send;
    if (rec.current?.state === "recording") rec.current.stop();
  }, []);

  useEffect(() => {
    if (!recording) return;
    const tick = setInterval(() => setSeconds((s) => (s === null ? null : s + 1)), 1000);
    const limit = setTimeout(() => stop(true), MAX_SECONDS * 1000);
    return () => { clearInterval(tick); clearTimeout(limit); };
  }, [recording, stop]);
  useEffect(() => () => stop(false), [stop]); // closing the chat discards it and frees the microphone

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const r = new MediaRecorder(stream, { mimeType: mime });
      const chunks: BlobPart[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((x) => x.stop());
        setSeconds(null);
        if (keep.current) onDone(new File(chunks, `voice.${mime.includes("webm") ? "webm" : "m4a"}`, { type: mime }));
      };
      keep.current = true;
      rec.current = r; r.start(); setSeconds(0);
    } catch { onBlocked(); }
  };
  return { seconds, start, stop };
}
