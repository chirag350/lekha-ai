"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, ShieldCheck } from "lucide-react";

/**
 * The approval gate, played out: four PIN digits go in one by one, then the button turns into "approved".
 * Loops while on screen; holds the finished state under reduced motion.
 */
const STEP_MS = 420;
const FRAMES = 4 /* digits */ + 1 /* press */ + 5 /* hold approved */ + 2 /* rest empty */;

const RM = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => { const m = matchMedia(RM); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };

export function PinDemo({ label, done }: { label: string; done: string }) {
  const reduce = useSyncExternalStore(subscribe, () => matchMedia(RM).matches, () => false);
  const [tick, setF] = useState(0);
  const f = reduce ? 5 : tick;
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduce) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (e.isIntersecting) id = setInterval(() => setF((x) => (x + 1) % FRAMES), STEP_MS);
    }, { threshold: 0.4 });
    if (root.current) io.observe(root.current);
    return () => { io.disconnect(); clearInterval(id); };
  }, [reduce]);
  const filled = Math.min(f, 4);
  const ok = f >= 5 && f < 10;
  return (
    <div ref={root} className="overflow-hidden rounded-2xl bg-card p-5 ring-1 ring-line">
      <div className="flex justify-center gap-3" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`size-4 rounded-full transition-all duration-200 ${i < filled ? "scale-100 bg-ink" : "scale-90 bg-transparent ring-2 ring-line-strong"}`} />
        ))}
      </div>
      <span aria-hidden="true" className={`relative mt-5 flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full text-[0.98rem] font-semibold text-white transition-[background-color,transform] duration-200 ${ok ? "bg-safe" : f === 4 ? "scale-[0.97] bg-wa-deep" : "bg-safe/85"}`}>
        <span className={`absolute inset-0 flex items-center justify-center gap-2 transition-all duration-300 ${ok ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"}`}><Check className="size-4" strokeWidth={2.5} />{label}</span>
        <span className={`absolute inset-0 flex items-center justify-center gap-2 transition-all duration-300 ${ok ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"}`}><ShieldCheck className="size-5" strokeWidth={2.25} />{done}</span>
      </span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
