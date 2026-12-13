"use client";
import { useState } from "react";
import Link from "next/link";
import { BookOpen, Play } from "lucide-react";
import { LogoMark } from "@/components/brand";
import { ACTS, CHAPTERS, type Chapter } from "@/story/script";
import { Fit } from "./parts";
import { SCENES, SHEET, type StoryEvalSummary } from "./Scenes";
import "./story.css";

/** One finished scene, still live: the PIN pad on the return works here too. */
function Still({ ch, links, evals }: { ch: Chapter; links: { telegram: string | null }; evals?: StoryEvalSummary | null }) {
  const [done, setDone] = useState(false);
  const Scene = SCENES[ch.id];
  return (
    <div data-dark={ch.act === "before" || ch.act === "next"} className="story h-[22rem] rounded-[24px] px-3 py-4 sm:h-[36rem] sm:px-6">
      <Fit w={SHEET.w} h={SHEET.h} max={1.1}><Scene step={Infinity} speaking={false} gate={{ waiting: false, done, submit: () => setDone(true) }} links={links} evals={evals} /></Fit>
    </div>
  );
}

/** The whole story on one page: everything visible, nothing timed. Also what a screen reader or a no-JS visit gets. */
export function StoryRead({ links, evals }: { links: { telegram: string | null }; evals?: StoryEvalSummary | null }) {
  const opensAct = (i: number) => i === 0 || CHAPTERS[i - 1].act !== CHAPTERS[i].act;
  return (
    <div lang="en" className="min-h-dvh bg-ground">
      <header className="sticky top-0 z-10 border-b border-line/70 bg-ground/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold"><LogoMark size={26} />Lekha.ai</Link>
          <a href="/story" className="press ml-auto inline-flex min-h-10 items-center gap-2 rounded-full bg-band px-4 text-[0.92rem] font-medium text-band-ink hover:bg-band-2"><Play className="size-4" fill="currentColor" />Play with sound</a>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="max-w-3xl py-12">
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.4rem)]">A month at <span className="marker">Vijaya Precision Works</span></h1>
          <p className="mt-5 text-[1.15rem] leading-relaxed text-ink-2">Start with our informal discovery interviews, follow along in the <a href="/demo?as=owner" className="font-medium text-blue underline">Vijaya Precision Works demo</a> (fictional shop, PIN 2468), or <a href="#architecture" className="font-medium text-ink underline">jump to Architecture, Evals &amp; Pricing</a>.</p>
          <nav aria-label="Chapters" className="mt-8 flex flex-wrap gap-1.5">
            {CHAPTERS.map((c, i) => <a key={c.id} href={`#${c.id}`} className="rounded-full bg-card px-3 py-1.5 text-[0.85rem] font-medium ring-1 ring-line hover:ring-ink-3"><span className="tnum text-ink-3">{i + 1}</span> {c.title}</a>)}
          </nav>
        </div>
        {CHAPTERS.map((c, i) => {
          const head = opensAct(i) ? <h2 className="mt-16 border-t border-line-strong pt-6 text-[1.05rem] font-medium text-ink-2">{ACTS[c.act]}</h2> : null;
          return (
            <div key={c.id}>
              {head}
              <section id={c.id} aria-labelledby={`${c.id}-t`} className="grid scroll-mt-20 gap-8 py-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-5">
                  <div className="flex items-end gap-4">
                    {c.day && <span className="amount text-[3rem] leading-[0.8]">{c.day.d}<span className="ml-2 text-[0.85rem] font-normal tracking-normal text-ink-3">{c.day.dow}, {c.day.mon} 2026</span></span>}
                  </div>
                  <h3 id={`${c.id}-t`} className="display mt-3 text-[clamp(1.7rem,3vw,2.4rem)]"><span className="tnum text-ink-3">{i + 1}.</span> {c.title}</h3>
                  <div className="mt-5 space-y-3 text-[1.12rem] leading-[1.65]">
                    {c.lines.map((l, j) => l.voice && l.voice !== "narrator" ? (
                      <blockquote key={j} className="border-l-2 border-mark pl-4">
                        <span lang={l.lang === "kn" ? "kn" : undefined}>{l.text}</span>
                        {l.gloss && <span className="mt-1 block text-[0.95rem] italic text-ink-3">{l.gloss}</span>}
                      </blockquote>
                    ) : <p key={j}>{l.text}</p>)}
                  </div>
                  {(c.fine || c.fineLink) && (
                    <p className="mt-5 flex gap-2 text-[0.88rem] leading-relaxed text-ink-3">
                      <BookOpen className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
                      <span>
                        {c.fine}
                        {c.fineLink && (
                          <>
                            {c.fine ? " " : ""}
                            {c.fineLink.prefix}
                            <Link href={c.fineLink.href} className="font-medium text-ink underline underline-offset-2 hover:text-blue">
                              {c.fineLink.label}
                            </Link>
                            .
                          </>
                        )}
                      </span>
                    </p>
                  )}
                  <a href={`/story#${c.id}`} className="draw mt-5 inline-flex items-center gap-2 text-[0.92rem] font-medium"><Play className="size-3.5" fill="currentColor" />Hear this chapter</a>
                </div>
                <div className="lg:col-span-7"><Still ch={c} links={links} evals={evals} /></div>
              </section>
            </div>
          );
        })}
      </main>
    </div>
  );
}
