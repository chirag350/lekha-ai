"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronLeft, ChevronRight, FileText, List, Pause, Play, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { ACTS, CHAPTERS, DEMO_PIN, spoken, type Chapter, type Line } from "@/story/script";
import type { EvalSnapshot } from "@/evals/snapshot";
import manifest from "@/story/voice-manifest.json";
import { GAP, TURN } from "@/story/runtime";
import { JudgeExpressCard } from "./JudgeExpressCard";
import { Fit } from "./parts";
import { SCENES, SHEET } from "./Scenes";
import "./story.css";

type Entry = { src: string; ms: number; t: string };
const VOICE = (manifest as { lines: Record<string, Entry> }).lines;

const RATES = [1, 1.25, 1.5] as const;

/** The recorded line, if its text still matches the script (an edited line plays silently until re-recorded). */
function voiceFor(ch: Chapter, i: number): Entry | null {
  const e = VOICE[`${ch.id}.${i}`];
  return e && e.t === spoken(ch.lines[i]) ? e : null;
}
/** Reading time when there's no recording: about 3 words a second, never under 2.2 s. */
const readMs = (l: Line) => Math.max(2200, l.text.split(/\s+/).length * 330);
const lineMs = (ch: Chapter, i: number) => voiceFor(ch, i)?.ms ?? readMs(ch.lines[i]);
const chapterMs = (ch: Chapter) => ch.lines.reduce((s, _, i) => s + lineMs(ch, i) + GAP, 0);
const TOTAL = CHAPTERS.reduce((s, c) => s + chapterMs(c), 0);
const HAS_VOICE = CHAPTERS.some((c) => c.lines.some((_, i) => voiceFor(c, i)));
const dark = (ch: Chapter | undefined) => !ch || ch.act === "before" || ch.act === "next";
const mins = (ms: number) => `${Math.floor(ms / 60000)} min ${String(Math.round((ms % 60000) / 1000)).padStart(2, "0")} s`;
const FORM = CHAPTERS.map((c, i) => ({ c, i })).filter(({ c }) => c.form && c.id !== "inside");

export function StoryMode({ links, locale, snap }: { links: { telegram: string | null }; locale: string; snap?: EvalSnapshot | null }) {
  const [started, setStarted] = useState(false);
  const [ci, setCi] = useState(0);
  const [li, setLi] = useState(0);
  /** Narrated mode: the highlight follows the voice and the scene builds line by line. Off = read at your own pace. */
  const [follow, setFollow] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(HAS_VOICE);
  const [rate, setRate] = useState<(typeof RATES)[number]>(1);
  const [speaking, setSpeaking] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [gates, setGates] = useState<Record<string, boolean>>({});
  const [menu, setMenu] = useState(false);
  const [ended, setEnded] = useState(false);
  /** The browser wouldn't play sound without a tap (e.g. opened from a link). */
  const [needTap, setNeedTap] = useState(false);

  const audio = useRef<HTMLAudioElement | null>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const textBox = useRef<HTMLDivElement>(null);
  const clock = useRef({ key: "", start: 0, left: 0 });

  const ch = CHAPTERS[ci];
  const Scene = SCENES[ch.id];
  const step = follow ? li : Infinity;

  useEffect(() => { audio.current = new Audio(); audio.current.preload = "auto"; return () => { audio.current?.pause(); }; }, []);

  // Open a chapter from the address (#hosur), paused, so a shared link lands on the right page.
  useEffect(() => {
    const open = () => {
      const i = CHAPTERS.findIndex((c) => c.id === location.hash.slice(1));
      if (i >= 0) { setCi(i); setLi(0); setFollow(true); setPlaying(true); setStarted(true); }
    };
    const raf = requestAnimationFrame(open);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => { if (started) history.replaceState(null, "", `#${ch.id}`); }, [started, ch.id]);

  const advance = useCallback(() => {
    const c = CHAPTERS[ci];
    if (c.gate === li && !gates[c.id]) { setWaiting(true); return; }
    if (li + 1 < c.lines.length) setLi(li + 1);
    else if (ci + 1 < CHAPTERS.length) { setCi(ci + 1); setLi(0); }
    else { setPlaying(false); setEnded(true); }
  }, [ci, li, gates]);

  // The player: one line at a time, by voice when there's a recording and sound is on, otherwise by reading time.
  useEffect(() => {
    if (!started || !playing || waiting) return;
    const c = CHAPTERS[ci];
    const e = sound ? voiceFor(c, li) : null;
    const gap = (li + 1 < c.lines.length || c.gate === li ? GAP : TURN) / rate;
    let t: ReturnType<typeof setTimeout> | undefined;
    let off = false;
    const done = () => { if (!off) t = setTimeout(advance, gap); };
    const key = `${ci}.${li}`;
    const silent = () => {
      const left = clock.current.key === key && clock.current.left > 0 ? clock.current.left : lineMs(c, li) / rate;
      clock.current = { key, start: performance.now(), left };
      t = setTimeout(done, left);
    };
    const a = audio.current;
    if (e && a) {
      const src = new URL(e.src, location.href).href;
      if (a.src !== src) a.src = src;
      a.playbackRate = rate;
      const onEnd = () => done();
      const onErr = () => silent();
      const onPlay = () => setSpeaking(true);
      const onStop = () => setSpeaking(false);
      a.addEventListener("ended", onEnd); a.addEventListener("error", onErr);
      a.addEventListener("playing", onPlay); a.addEventListener("pause", onStop); a.addEventListener("ended", onStop);
      a.play().then(() => setNeedTap(false)).catch((err: DOMException) => {
        setSpeaking(false);
        if (err.name === "NotAllowedError") { setPlaying(false); setNeedTap(true); } else silent();
      });
      // Warm up the next line so there's no gap.
      const n = li + 1 < c.lines.length ? voiceFor(c, li + 1) : CHAPTERS[ci + 1] ? voiceFor(CHAPTERS[ci + 1], 0) : null;
      if (n) fetch(n.src).catch(() => {});
      return () => {
        off = true; clearTimeout(t); a.pause(); setSpeaking(false);
        a.removeEventListener("ended", onEnd); a.removeEventListener("error", onErr);
        a.removeEventListener("playing", onPlay); a.removeEventListener("pause", onStop); a.removeEventListener("ended", onStop);
      };
    }
    silent();
    return () => {
      off = true; clearTimeout(t);
      if (clock.current.key === key) clock.current.left -= performance.now() - clock.current.start;
    };
  }, [started, playing, waiting, ci, li, sound, rate, advance]);

  // Progress inside the current chapter, drawn on the timeline without re-rendering every frame.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const c = CHAPTERS[ci];
      const total = chapterMs(c);
      let done = 0;
      for (let i = 0; i < Math.min(li, c.lines.length); i++) done += lineMs(c, i) + GAP;
      const a = audio.current;
      const cur = !follow ? total : playing && a && !a.paused && a.duration ? a.currentTime * 1000
        : playing && clock.current.key === `${ci}.${li}` ? (lineMs(c, li) - Math.max(0, clock.current.left - (performance.now() - clock.current.start) * rate)) : 0;
      if (fill.current) fill.current.style.transform = `scaleX(${Math.min(1, (done + cur) / total)})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ci, li, follow, playing, rate]);

  // Keep the spoken line in view on small screens.
  useEffect(() => {
    if (!follow) return;
    const el = textBox.current?.querySelector<HTMLElement>(`[data-line="${li}"]`);
    el?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [li, ci, follow]);
  useEffect(() => { textBox.current?.scrollTo({ top: 0 }); }, [ci]);

  const go = useCallback((i: number, line = 0) => {
    const n = Math.max(0, Math.min(CHAPTERS.length - 1, i));
    clock.current.key = "";
    setWaiting(false); setEnded(false);
    setCi(n); setLi(Math.max(0, Math.min(line, CHAPTERS[n].lines.length - 1)));
  }, []);

  /** Start narrating. Called from a click, so the browser lets the audio play (iOS needs this). */
  const begin = useCallback((i: number, withSound: boolean) => {
    const c = CHAPTERS[i];
    const e = withSound ? voiceFor(c, 0) : null;
    if (e && audio.current) { audio.current.src = new URL(e.src, location.href).href; audio.current.play().catch(() => {}); }
    setSound(withSound && HAS_VOICE); setFollow(true); setPlaying(true); setStarted(true); setMenu(false);
    go(i);
  }, [go]);

  const toggle = useCallback(() => {
    if (ended) { begin(0, sound); return; }
    if (!follow) { begin(ci, sound); return; }
    if (!playing && audio.current && sound) audio.current.play().catch(() => {});
    setPlaying((p) => !p);
  }, [ended, follow, playing, sound, ci, begin]);

  const nextLine = useCallback(() => {
    if (!follow) return go(ci + 1);
    if (ch.gate === li && !gates[ch.id]) { setWaiting(true); return; }
    if (li + 1 < ch.lines.length) go(ci, li + 1); else go(ci + 1);
  }, [follow, ci, li, ch, gates, go]);
  const prevLine = useCallback(() => {
    if (!follow) return go(ci - 1);
    if (li > 0) go(ci, li - 1); else go(ci - 1, CHAPTERS[Math.max(0, ci - 1)].lines.length - 1);
  }, [follow, ci, li, go]);

  // The right PIN lets the story go on (after a beat, so the tick can be seen). Typed early, it just counts.
  const passGate = useCallback(() => {
    setGates((g) => ({ ...g, [ch.id]: true }));
    if (!waiting) return;
    const at = ch.gate ?? 0;
    setTimeout(() => { clock.current.key = ""; setWaiting(false); setLi(at + 1); }, 900);
  }, [ch, waiting]);
  const skipGate = useCallback(() => { setGates((g) => ({ ...g, [ch.id]: true })); setWaiting(false); go(ci, (ch.gate ?? li) + 1); }, [ch, ci, li, go]);

  useEffect(() => {
    if (!started) return;
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea, select")) return;
      if (e.key === "Escape") { setMenu(false); return; }
      if (menu) return;
      if (e.key === " " && !t.closest("button, a")) { e.preventDefault(); toggle(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); if (e.shiftKey) go(ci + 1); else nextLine(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); if (e.shiftKey) go(ci - 1); else prevLine(); }
      else if (e.key === "m" || e.key === "M") setSound((s) => !s && HAS_VOICE);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [started, menu, toggle, nextLine, prevLine, go, ci]);

  const gate = useMemo(() => ({ waiting, done: !!gates[ch.id], submit: passGate }), [waiting, gates, ch.id, passGate]);

  if (!started) return <Cover locale={locale} snap={snap} onPlay={(i) => begin(i, true)} onRead={(i) => { setFollow(false); setPlaying(false); setStarted(true); go(i); }} />;

  const isDark = dark(ch);
  return (
    <div lang="en" data-dark={isDark} className="story fixed inset-0 flex flex-col">
      <p className="sr-only" aria-live="polite">{`Chapter ${ci + 1} of ${CHAPTERS.length}: ${ch.title}`}</p>
      {/* ------------------------------------------------ top bar */}
      <header className="flex h-14 shrink-0 items-center gap-2 px-4 sm:gap-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold" aria-label="Lekha.ai home"><LogoMark size={26} /><span className="hidden sm:inline">Lekha.ai</span></Link>
        <span className="hidden text-[var(--room-ink-3)] sm:inline">·</span>
        <span className="min-w-0 truncate text-[0.92rem] text-[var(--room-ink-2)]">{ACTS[ch.act]} <span className="tnum text-[var(--room-ink-3)]">· {ci + 1}/{CHAPTERS.length}</span></span>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={() => setMenu(true)} className="press inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-[0.92rem] font-medium hover:bg-[var(--room-line)]"><List className="size-4" />Chapters</button>
          {HAS_VOICE && (
            <button type="button" onClick={() => setSound((s) => !s)} aria-pressed={sound} aria-label={sound ? "Turn sound off (M)" : "Turn sound on (M)"} title={sound ? "Sound on (M)" : "Sound off (M)"}
              className="press grid size-10 place-items-center rounded-full hover:bg-[var(--room-line)]">{sound ? <Volume2 className="size-[18px]" /> : <VolumeX className="size-[18px]" />}</button>
          )}
          <button type="button" onClick={() => setRate((r) => RATES[(RATES.indexOf(r) + 1) % RATES.length])} aria-label={`Speed ${rate}×`} title="Speed"
            className="press tnum min-h-10 rounded-full px-2.5 text-[0.88rem] font-medium hover:bg-[var(--room-line)]">{rate}×</button>
          <Link href="/" aria-label="Close story mode" className="press grid size-10 place-items-center rounded-full hover:bg-[var(--room-line)]"><X className="size-5" /></Link>
        </div>
      </header>

      {/* ------------------------------------------------ stage */}
      <main className="flex min-h-0 flex-1 flex-col gap-3 px-4 sm:px-6 lg:mx-auto lg:grid lg:w-full lg:max-w-[88rem] lg:grid-cols-12 lg:gap-10">
        <section aria-label="Scene" className="h-[38svh] shrink-0 lg:order-2 lg:col-span-7 lg:h-auto lg:py-6">
          <Fit w={SHEET.w} h={SHEET.h} max={1.35}>
            <Scene step={step} speaking={speaking} gate={gate} links={links} />
          </Fit>
        </section>
        <section ref={textBox} aria-live="off" className="min-h-0 flex-1 overflow-y-auto pb-4 lg:order-1 lg:col-span-5 lg:flex lg:flex-col lg:justify-center-safe lg:py-6">
          <Words key={ch.id} ch={ch} li={li} follow={follow} onLine={(i) => { if (!follow) setFollow(true); go(ci, i); if (!playing) { if (sound) audio.current?.play().catch(() => {}); setPlaying(true); } }} />
        </section>
      </main>

      {/* ------------------------------------------------ controls + timeline */}
      <footer className="shrink-0 px-4 pb-4 pt-2 sm:px-6">
        {needTap && !playing && (
          <button type="button" onClick={toggle} className="press mx-auto mb-2 flex w-fit items-center gap-2 rounded-full bg-mark px-4 py-1.5 text-[0.9rem] font-medium text-ink">
            <Play className="size-3.5" fill="currentColor" />Press play to hear this chapter
          </button>
        )}
        {waiting && (
          <div role="status" className="mx-auto mb-2 flex w-fit items-center gap-3 rounded-full bg-mark py-1.5 pl-4 pr-1.5 text-[0.9rem] font-medium text-ink">
            Lekha is waiting for your PIN: {DEMO_PIN}
            <button type="button" onClick={skipGate} className="press inline-flex min-h-8 items-center gap-1.5 rounded-full bg-ink px-3 text-[0.82rem] text-mark"><SkipForward className="size-3.5" />Skip</button>
          </div>
        )}
        <div className="flex items-center gap-2 sm:gap-3">
          <button type="button" onClick={prevLine} aria-label={follow ? "Previous line (←)" : "Previous chapter"} className="press grid size-10 shrink-0 place-items-center rounded-full hover:bg-[var(--room-line)]"><ChevronLeft className="size-5" /></button>
          <button type="button" onClick={toggle} aria-label={playing && follow && !ended ? "Pause (space)" : "Play (space)"}
            className="press grid size-12 shrink-0 place-items-center rounded-full bg-mark text-ink shadow-[var(--shadow-sm)]">
            {playing && follow && !ended ? <Pause className="size-5" fill="currentColor" /> : <Play className="ml-0.5 size-5" fill="currentColor" />}
          </button>
          <button type="button" onClick={nextLine} aria-label={follow ? "Next line (→)" : "Next chapter"} className="press grid size-10 shrink-0 place-items-center rounded-full hover:bg-[var(--room-line)]"><ChevronRight className="size-5" /></button>
          <Timeline ci={ci} fill={fill} onPick={go} />
        </div>
      </footer>

      {menu && <Chapters ci={ci} onClose={() => setMenu(false)} onPick={(i) => { setMenu(false); go(i); }} />}
    </div>
  );
}

/* ---------------------------------------------------------------- the words, read along */
function Words({ ch, li, follow, onLine }: { ch: Chapter; li: number; follow: boolean; onLine: (i: number) => void }) {
  // Narrator lines run on as one paragraph; Lekha's and Vijaya's lines stand on their own.
  const blocks: { voice: Line["voice"]; items: number[] }[] = [];
  ch.lines.forEach((l, i) => {
    const v = l.voice ?? "narrator";
    const last = blocks[blocks.length - 1];
    if (last && v === "narrator" && (last.voice ?? "narrator") === "narrator") last.items.push(i);
    else blocks.push({ voice: v, items: [i] });
  });
  const state = (i: number) => !follow ? "done" : i < li ? "done" : i === li ? "now" : "next";
  const Say = ({ i }: { i: number }) => (
    <span data-line={i} data-state={state(i)} className="say" onClick={() => onLine(i)} role="button" tabIndex={-1} lang={ch.lines[i].lang === "kn" ? "kn" : undefined}>
      <span className="stroke">{ch.lines[i].text}</span>{" "}
    </span>
  );
  return (
    <article className="max-w-[36rem]">
      <div className="flex items-end gap-4">
        {ch.day && (
          <div className="flex shrink-0 items-end gap-2 border-r border-[var(--room-line)] pr-4" aria-label={`${ch.day.dow} ${ch.day.d} ${ch.day.mon} 2026`}>
            <span className="amount text-[3.4rem] leading-[0.8] lg:text-[4.2rem]">{ch.day.d}</span>
            <span className="pb-0.5 text-[0.82rem] leading-tight text-[var(--room-ink-2)]">{ch.day.dow}<br />{ch.day.mon} 2026</span>
          </div>
        )}
        <h1 className="display text-[clamp(1.7rem,2.9vw,2.7rem)]">{ch.title}</h1>
      </div>
      {ch.draft && <p className="mt-4 w-fit rounded-lg border border-dashed border-amber-bright px-3 py-1.5 text-[0.85rem] text-[var(--room-ink-2)]">Draft: the team will replace this chapter with their own notes.</p>}
      <div className="mt-6 space-y-4 text-[1.16rem] leading-[1.6] lg:text-[1.28rem]">
        {blocks.map((b) => b.voice === "narrator" || !b.voice ? (
          <p key={b.items[0]}>{b.items.map((i) => <Say key={i} i={i} />)}</p>
        ) : (
          <div key={b.items[0]} className="border-l-2 border-mark pl-4">
            <div className="mb-1 flex items-center gap-2 text-[0.82rem] font-medium text-[var(--room-ink-3)]">
              {b.voice === "lekha" || b.voice === "lekha_kn" ? <><LogoMark size={16} />Lekha{b.voice === "lekha_kn" ? " · consent, in Kannada" : ""}</> : <>Vijaya · voice note, in Kannada</>}
            </div>
            {b.items.map((i) => (
              <div key={i}>
                <Say i={i} />
                {ch.lines[i].gloss && <div className="mt-1 text-[0.95rem] italic text-[var(--room-ink-3)]">{ch.lines[i].gloss}</div>}
              </div>
            ))}
          </div>
        ))}
      </div>
      {ch.fine && <p className="mt-6 flex gap-2 text-[0.84rem] leading-relaxed text-[var(--room-ink-3)]"><BookOpen className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />{ch.fine}</p>}
      {ch.form && <p className="mt-3 flex gap-2 text-[0.84rem] leading-relaxed text-[var(--room-ink-3)]"><FileText className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} /><span>Form question: <span className="text-[var(--room-ink-2)]">{ch.form}</span></span></p>}
    </article>
  );
}

/* ---------------------------------------------------------------- timeline */
function Timeline({ ci, fill, onPick }: { ci: number; fill: React.RefObject<HTMLSpanElement | null>; onPick: (i: number) => void }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-[3px]" role="group" aria-label="Chapters">
      {CHAPTERS.map((c, i) => (
        <button key={c.id} type="button" onClick={() => onPick(i)} aria-label={`${i + 1}. ${c.title}`} aria-current={i === ci ? "step" : undefined} title={`${i + 1}. ${c.title}`}
          style={{ flexGrow: chapterMs(c) }} className="group relative h-8 min-w-[6px] basis-0">
          <span className={`absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-[var(--room-line)] transition-[height] duration-150 group-hover:h-2.5 ${i === ci ? "h-2.5" : ""}`}>
            {i < ci && <span className="tl-fill absolute inset-0" />}
            {i === ci && <span ref={fill} className="tl-fill absolute inset-0" style={{ transform: "scaleX(0)" }} />}
          </span>
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- chapter list */
function Chapters({ ci, onClose, onPick }: { ci: number; onClose: () => void; onPick: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>("[aria-current]")?.focus();
    return () => prev?.focus();
  }, []);
  const acts = Object.keys(ACTS) as (keyof typeof ACTS)[];
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div ref={box} role="dialog" aria-modal="true" aria-label="Chapters" onClick={(e) => e.stopPropagation()}
        className="enter flex h-full w-full max-w-md flex-col overflow-y-auto bg-card text-ink shadow-[var(--shadow-lg)]">
        <div className="sticky top-0 flex items-center justify-between border-b border-line bg-card px-5 py-3">
          <span className="font-semibold">Chapters</span>
          <button type="button" onClick={onClose} aria-label="Close" className="press grid size-10 place-items-center rounded-full hover:bg-ground"><X className="size-5" /></button>
        </div>
        <div className="border-b border-line px-5 py-4">
          <div className="text-[0.85rem] font-medium text-ink-2">For judges: the form answers</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {FORM.map(({ c, i }) => <button key={c.id} type="button" onClick={() => onPick(i)} className="press rounded-full bg-mark-soft px-3 py-1.5 text-[0.85rem] font-medium hover:bg-mark">{c.title}</button>)}
          </div>
        </div>
        {acts.map((a) => (
          <div key={a} className="px-3 py-3">
            <div className="px-2 pb-1 text-[0.8rem] font-medium text-ink-3">{ACTS[a]}</div>
            {CHAPTERS.map((c, i) => c.act !== a ? null : (
              <button key={c.id} type="button" onClick={() => onPick(i)} aria-current={i === ci ? "true" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-ground ${i === ci ? "bg-mark-soft" : ""}`}>
                <span className="tnum w-6 shrink-0 text-right text-[0.8rem] text-ink-3">{i + 1}</span>
                <span className="min-w-0 flex-1"><span className="block font-medium">{c.title}</span>
                  {c.day && <span className="text-[0.8rem] text-ink-3">{c.day.dow} {c.day.d} {c.day.mon}</span>}</span>
                <span className="tnum shrink-0 text-[0.8rem] text-ink-3">{Math.round(chapterMs(c) / 1000)} s</span>
              </button>
            ))}
          </div>
        ))}
        <a href="/story?read=1" className="mx-5 mb-6 mt-2 inline-flex items-center gap-2 text-[0.92rem] font-medium text-blue"><FileText className="size-4" />Read the whole story on one page</a>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- cover */
const NOTE: Record<string, string> = {
  hi: "यह कहानी अभी सिर्फ़ अंग्रेज़ी में है।",
  kn: "ಈ ಕಥೆ ಸದ್ಯಕ್ಕೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತ್ರ ಇದೆ.",
};
function Cover({ locale, snap, onPlay, onRead }: { locale: string; snap?: EvalSnapshot | null; onPlay: (i: number) => void; onRead: (i: number) => void }) {
  // November 2026 starts on a Sunday. The days that matter are the chapters.
  const days = new Map<string, number>();
  CHAPTERS.forEach((c, i) => { if (c.day) days.set(`${c.day.mon}-${c.day.d}`, i); });
  const cells = Array.from({ length: 35 }, (_, k) => k + 1);
  const firstHow = CHAPTERS.findIndex((c) => c.act === "how");
  return (
    <div lang="en" data-dark="true" className="story fixed inset-0 overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-[88rem] flex-col px-4 sm:px-6">
        <header className="flex h-14 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold"><LogoMark size={26} />Lekha.ai</Link>
          <Link href="/" aria-label="Back to the site" className="press grid size-10 place-items-center rounded-full hover:bg-white/10"><X className="size-5" /></Link>
        </header>
        <div className="mb-4 pt-2">
          <JudgeExpressCard dark snap={snap} />
        </div>
        <div className="grid flex-1 items-center gap-12 py-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="display text-[clamp(2.6rem,5.6vw,4.9rem)] !leading-[1.12]">
              <span className="block">A month at</span>
              <span className="block"><span className="cover-mark">Vijaya Precision Works</span></span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[1.15rem] leading-relaxed text-[var(--room-ink-2)] sm:text-[1.25rem]">
              A simulated Peenya machine shop, twenty bills, and every GST, FSSAI, ESI, TDS &amp; 43B(h) deadline that lands in one month — paired with lessons from our field interviews and full architecture breakdown.
            </p>
            <div className="mt-8 flex flex-col gap-3 min-[480px]:flex-row">
              <button type="button" onClick={() => onPlay(0)} className="press inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full bg-mark px-6 text-[1.05rem] font-semibold text-ink">
                <Play className="size-5" fill="currentColor" />{HAS_VOICE ? "Play with sound" : "Play"}
              </button>
              <button type="button" onClick={() => onRead(0)} className="press inline-flex min-h-13 items-center justify-center rounded-full px-6 text-[1.05rem] font-medium ring-1 ring-white/25 hover:ring-white/60">Read at my own pace</button>
            </div>
            <p className="mt-4 text-[0.92rem] text-[var(--room-ink-3)]">
              {mins(TOTAL)}{HAS_VOICE ? ", pre-recorded static Sarvam Bulbul audio (zero live API cost)" : ""}. The story is the first {Math.round(CHAPTERS.slice(0, firstHow).reduce((s, c) => s + chapterMs(c), 0) / 60000)} minutes. Space pauses, arrows move, and 1.25× / 1.5× speed is a tap away.
            </p>
            {NOTE[locale] && <p lang={locale} className="mt-2 text-[0.95rem] text-[var(--room-ink-2)]">{NOTE[locale]}</p>}
            <div className="mt-10 border-t border-white/12 pt-5">
              <div className="text-[0.88rem] text-[var(--room-ink-3)]">For judges, straight to the form answers</div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {FORM.map(({ c, i }) => (
                  <button key={c.id} type="button" onClick={() => onPlay(i)} className="press rounded-full bg-white/8 px-3.5 py-2 text-[0.9rem] font-medium ring-1 ring-white/15 hover:ring-white/45">{c.title}</button>
                ))}
                <a href="/story?read=1" className="press inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.9rem] font-medium text-mark hover:underline"><FileText className="size-4" />All of it on one page</a>
              </div>
            </div>
          </div>

          {/* The month, as a pocket diary page. Each marked day opens its chapter. */}
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-[26rem] rounded-[18px] bg-[#fffef9] p-5 text-[#1d1f1c] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)] sm:p-6">
              <div className="flex items-baseline justify-between"><span className="text-[1.15rem] font-bold">November 2026</span><span className="text-[0.78rem] text-[#1d1f1c]/55">Vijaya Precision Works</span></div>
              <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[0.72rem] text-[#1d1f1c]/50">{["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i}>{d}</span>)}</div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {cells.map((d) => {
                  const day = d <= 30 ? d : null;
                  const i = day ? days.get(`Nov-${day}`) : undefined;
                  if (!day) return <span key={d} />;
                  return i === undefined ? (
                    <span key={d} className="tnum grid aspect-square place-items-center text-[0.9rem] text-[#1d1f1c]/45">{day}</span>
                  ) : (
                    <button key={d} type="button" onClick={() => onPlay(i)} title={CHAPTERS[i].title} aria-label={`${day} November: ${CHAPTERS[i].title}`}
                      className="press tnum grid aspect-square place-items-center rounded-full bg-mark text-[0.95rem] font-semibold text-ink hover:ring-2 hover:ring-ink">{day}</button>
                  );
                })}
              </div>
              <div className="mt-4 border-t border-[#1d1f1c]/12 pt-3 text-[0.8rem] leading-relaxed text-[#1d1f1c]/65">
                Vijaya and her shop are made up. The rules, deadlines and penalties are real, and every rupee in the story is in the demo business you can open at the end.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
