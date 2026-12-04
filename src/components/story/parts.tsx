"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookOpen, Delete } from "lucide-react";
import { LogoMark } from "@/components/brand";

/** Something in a scene that shows up on its line, and keeps its space before that so nothing jumps. */
export function Rv({ on, d = 0, className = "", children }: { on: boolean; d?: number; className?: string; children: React.ReactNode }) {
  return <div data-on={on} aria-hidden={!on || undefined} className={`rv ${className}`} style={{ "--d": `${on ? d : 0}ms` } as React.CSSProperties}>{children}</div>;
}

/** A field on a bill, lit by the highlighter. */
export function Lit({ on, d = 0, className = "", children }: { on: boolean; d?: number; className?: string; children: React.ReactNode }) {
  return <span data-on={on} className={`lit ${className}`} style={{ "--d": `${d}ms` } as React.CSSProperties}>{children}</span>;
}

/** A printed bill on the counter. */
export function Paper({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-[6px] bg-[#fffef9] px-5 py-4 text-[#1d1f1c] shadow-[0_24px_48px_-20px_rgb(17_21_18/0.45),0_1px_0_rgb(0_0_0/0.04)] ${className}`}>{children}</div>;
}

export function PRow({ k, v, strong = false, className = "" }: { k: React.ReactNode; v: React.ReactNode; strong?: boolean; className?: string }) {
  return <div className={`flex items-baseline justify-between gap-3 ${strong ? "font-semibold" : ""} ${className}`}><span className="text-[#1d1f1c]/65">{k}</span><span className="font-mono tabular-nums">{v}</span></div>;
}

/** Lekha's chat, as the product draws it: a band header, Lekha's messages beside her mark, the owner's in ink. */
export function Thread({ title = "Lekha", note, className = "", children }: { title?: string; note?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <div className={`overflow-hidden rounded-[18px] bg-card text-ink shadow-[var(--shadow)] ring-1 ring-line ${className}`}>
      <div className="flex items-center gap-2.5 bg-band px-4 py-2.5 text-band-ink">
        <LogoMark size={24} />
        <span className="font-semibold">{title}</span>
        <span className="ml-auto text-[0.78rem] text-band-ink/60">{note}</span>
      </div>
      <div className="flex flex-col gap-2.5 p-3.5">{children}</div>
    </div>
  );
}

export function FromLekha({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex max-w-[94%] items-start gap-2 ${className}`}>
      <LogoMark size={22} className="mt-1 shrink-0" />
      <div className="min-w-0 rounded-2xl rounded-tl-md bg-ground px-3.5 py-2.5 text-[0.92rem] leading-snug">{children}</div>
    </div>
  );
}

export function FromOwner({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`ml-auto w-fit max-w-[82%] rounded-2xl rounded-tr-md bg-band px-3.5 py-2 text-[0.92rem] leading-snug text-band-ink ${className}`}>{children}</div>;
}

/** Reply buttons as the product shows them: the first is the main one. */
export function Replies({ items, picked }: { items: string[]; picked?: number }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {items.map((b, i) => (
        <span key={b} className={`inline-flex min-h-8 items-center rounded-full px-3 text-[0.82rem] font-medium transition-colors duration-300 ${
          picked === i ? "bg-safe text-white" : i === 0 ? "bg-band text-band-ink" : "bg-card text-ink ring-1 ring-line-strong"}`}>{b}</span>
      ))}
    </div>
  );
}

/** The law, cited. */
export function Law({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-md bg-ground-2 px-2 py-0.5 font-mono text-[0.74rem] text-ink-2 ${className}`}><BookOpen className="size-3.5 shrink-0" strokeWidth={1.75} />{children}</span>;
}

/** An Indian number plate, drawn as one. */
export function Plate({ no }: { no: string }) {
  return (
    <span className="inline-flex items-stretch overflow-hidden rounded-md border-2 border-ink bg-white font-bold text-ink">
      <span className="flex items-end justify-center bg-[#1f4fa8] px-1.5 pb-1 text-[0.55rem] font-medium leading-none text-white">IND</span>
      <span className="font-mono px-2.5 py-1 text-[1.02rem] tracking-[0.08em]">{no}</span>
    </span>
  );
}

/** The 4-digit PIN pad. Typing is real: the story waits for it. */
export function PinPad({ active, done, pin, onDone, autoFill }: { active: boolean; done: boolean; pin: string; onDone: () => void; autoFill?: boolean }) {
  const [v, setV] = useState("");
  const [bad, setBad] = useState(false);
  const shown = done ? pin : active ? v : "";
  const live = useRef({ v, bad, active, done });
  useLayoutEffect(() => { live.current = { v, bad, active, done }; });
  const type = useCallback((next: (s: string) => string) => {
    const cur = live.current;
    if (!cur.active || cur.done || cur.bad) return;
    const n = next(cur.v).slice(0, pin.length);
    setV(n);
    if (n.length < pin.length) return;
    if (n === pin) { onDone(); return; }
    setBad(true);
    setTimeout(() => { setV(""); setBad(false); }, 700);
  }, [pin, onDone]);
  // Keyboard digits work too while the pad is waiting.
  useEffect(() => {
    if (!active || done) return;
    const on = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); type((s) => s + e.key); }
      if (e.key === "Backspace") { e.preventDefault(); type((s) => s.slice(0, -1)); }
    };
    window.addEventListener("keydown", on, true);
    return () => window.removeEventListener("keydown", on, true);
  }, [active, done, type]);
  const press = (k: string) => type((s) => s + k);
  return (
    <div className="w-full">
      <div className={`flex justify-center gap-3 py-2 ${bad ? "text-risk" : ""}`} aria-live="polite">
        {Array.from({ length: pin.length }, (_, i) => (
          <span key={i} className={`size-3.5 rounded-full transition-colors duration-150 ${i < shown.length ? (bad ? "bg-risk" : done ? "bg-safe" : "bg-ink") : "bg-line-strong"}`} />
        ))}
        <span className="sr-only">{done ? "PIN accepted" : bad ? "Wrong PIN" : `${shown.length} of ${pin.length} digits`}</span>
      </div>
      <div className="mx-auto mt-1 grid max-w-[15rem] grid-cols-3 gap-1.5">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "fill", "0", "del"].map((k) => k === "fill" ? (
          <button key={k} type="button" disabled={!active || done} onClick={() => autoFill !== false && type(() => pin)}
            className="press min-h-10 rounded-xl text-[0.72rem] font-medium leading-tight text-blue disabled:opacity-40">Demo<br />{pin}</button>
        ) : k === "del" ? (
          <button key={k} type="button" aria-label="Delete" disabled={!active || done} onClick={() => type((s) => s.slice(0, -1))}
            className="press grid min-h-10 place-items-center rounded-xl text-ink-2 disabled:opacity-40"><Delete className="size-4" strokeWidth={1.75} /></button>
        ) : (
          <button key={k} type="button" disabled={!active || done} onClick={() => press(k)}
            className="press min-h-10 rounded-xl bg-ground text-[1.05rem] font-medium tabular-nums ring-1 ring-line hover:bg-ground-2 disabled:opacity-50">{k}</button>
        ))}
      </div>
    </div>
  );
}

/**
 * Scenes are drawn on a fixed sheet (w × h) and scaled to fit the stage, so a composition looks the same on
 * a projector and a phone.
 */
export function Fit({ w, h, max = 1.3, className = "", children }: { w: number; h: number; max?: number; className?: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setS(Math.min(max, (el.clientWidth / w) * 0.98, (el.clientHeight / h) * 0.98));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h, max]);
  return (
    <div ref={box} className={`relative h-full w-full overflow-hidden ${className}`}>
      <div style={{ width: w, height: h, transform: `translate(-50%, -50%) scale(${s})` }} className="absolute left-1/2 top-1/2">{children}</div>
    </div>
  );
}

const inrFmt = new Intl.NumberFormat("en-IN");
export const inr = (n: number) => `₹${inrFmt.format(n)}`;
