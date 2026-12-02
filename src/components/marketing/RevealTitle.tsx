"use client";
import { useEffect, useRef, useState } from "react";
import BlurText from "@/components/bits/BlurText/BlurText";

/**
 * The words are always plain, visible text until the heading is actually on screen (server HTML, no JS, slow phones,
 * reduced motion, full-page captures). Only when it scrolls into view does React Bits' BlurText take over and play once.
 */
export function RevealTitle({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [play, setPlay] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !ref.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPlay(true); io.disconnect(); } }, { rootMargin: "0px 0px -20% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  if (play) return <BlurText text={text} animateBy="words" delay={90} stepDuration={0.4} blur={8} distance={18} trigger="load" />;
  return <span ref={ref}>{text}</span>;
}
