"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { LangSwitch } from "@/components/LangSwitch";

/** One nav word that opens a full-width flat panel on hover (after 150ms) or focus; a click goes to its section. */
export function MegaWord({ label, title, items }: { label: string; title: string; items: { href: string; title: string; d: string }[] }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), 150); };
  const hide = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 120); };
  return (
    <div onMouseEnter={show} onMouseLeave={hide} onFocus={() => setOpen(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <a href="#app" aria-expanded={open} className="inline-flex min-h-11 items-center gap-1 text-[15px] font-medium text-ink-2 transition-colors duration-150 hover:text-ink">
        {label}<ChevronDown className={`size-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </a>
      <div className={`absolute inset-x-0 top-[72px] border-b border-line bg-ground transition-[opacity,transform] duration-200 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
        <div className="mx-auto grid max-w-[1248px] grid-cols-12 gap-6 px-6 py-8">
          <p className="col-span-3 text-[15px] text-ink-3">{title}</p>
          <ul className="col-span-9 grid grid-cols-2 gap-x-6 gap-y-2">
            {items.map((i) => (
              <li key={i.title}>
                <a href={i.href} onClick={() => setOpen(false)} className="group block rounded-md px-3 py-3 transition-colors duration-150 hover:bg-card">
                  <span className="block font-medium text-ink">{i.title}</span>
                  <span className="block text-[15px] text-ink-3 group-hover:text-ink-2">{i.d}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Under 1024: a 44px menu button that opens a full-screen sheet; any tap closes it. */
export function NavMenu({ words, label }: { words: { href: string; label: string }[]; label: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { document.documentElement.style.overflow = open ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [open]);
  return (
    <>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={label}
        className="press grid size-11 place-items-center rounded-md border border-line-strong bg-card lg:hidden">
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-ground px-4 pb-8 lg:hidden" onClick={() => setOpen(false)}>
          <ul className="divide-y divide-line border-b border-line">
            {words.map((w) => <li key={w.href + w.label}><a href={w.href} className="flex h-14 items-center text-[1.15rem] font-medium">{w.label}</a></li>)}
          </ul>
          <div className="mt-6" onClick={(e) => e.stopPropagation()}><LangSwitch /></div>
        </div>
      )}
    </>
  );
}
