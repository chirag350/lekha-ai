"use client";
import { useEffect, useRef } from "react";

/** Sets data-in on itself the first time it is on screen, so CSS (.rv, .rv-tick) can play the steps inside once. */
export function Reveal({ children, className = "", as: Tag = "div", threshold = 0.35 }: { children: React.ReactNode; className?: string; as?: "div" | "ol" | "ul" | "section"; threshold?: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.setAttribute("data-in", ""); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return <Tag ref={ref as never} data-reveal="" className={className}>{children}</Tag>;
}
