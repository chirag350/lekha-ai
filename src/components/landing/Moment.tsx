"use client";
import { useEffect, useRef } from "react";

type MomentEl = HTMLElement & { __moment?: { destroy?: () => void }; __momentP?: Promise<unknown> };
// The taste-skill moment loader lives in public/ as plain ES modules; import it by URL, outside the bundler.
const load = new Function("u", "return import(u)") as (u: string) => Promise<{ mount: (el: HTMLElement) => Promise<unknown> }>;

/**
 * Hosts one dealt moment (public/assets/moments/<id>). React renders the markup; the moment's module mounts on it
 * after hydration and is destroyed on unmount. Without script, under reduced motion and on phones it shows its still state.
 */
export function Moment({ id, opts, as: Tag = "section", className, children, ...rest }:
  { id: string; opts?: Record<string, unknown>; as?: "section" | "div" | "h2"; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<MomentEl>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    (window as unknown as { __momentsManual: boolean }).__momentsManual = true;
    let alive = true;
    load("/assets/moments/moments.js").then((m) => alive && m.mount(el)).catch(() => el.classList.add("mo-safe"));
    return () => { alive = false; try { el.__moment?.destroy?.(); } catch { /* gone */ } delete el.__moment; delete el.__momentP; el.removeAttribute("data-moment-mounted"); };
  }, []);
  return <Tag ref={ref as never} data-moment={id} data-moment-opts={opts ? JSON.stringify(opts) : undefined} className={className} {...rest}>{children}</Tag>;
}
