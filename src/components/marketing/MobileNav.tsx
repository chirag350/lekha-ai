"use client";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

/** The header's links below the xl breakpoint: a menu button that opens a full-width panel under the header. */
type L = { href: string; label: string };
/** `extra`: links that sit in the header bar on wider screens and only appear in the menu on phones. */
export function MobileNav({ links, extra, labels }: { links: L[]; extra: (L & { className: string })[]; labels: { open: string; close: string } }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.innerWidth >= 1280) setOpen(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [open]);
  return (
    <div className="xl:hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? labels.close : labels.open}
        className="press grid size-10 place-items-center rounded-full text-ink ring-1 ring-line-strong hover:ring-ink-3">
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <nav id="mobile-nav" className="absolute inset-x-0 top-full border-b border-line bg-ground shadow-[0_12px_24px_-12px_rgba(0,0,0,0.18)]">
          <ul className="mx-auto max-w-7xl px-4 py-2 sm:px-6">
            {links.map((l) => (
              <li key={l.href}><a href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-[1.05rem] font-medium text-ink-2 hover:text-ink">{l.label}</a></li>
            ))}
            {extra.map((l, i) => (
              <li key={l.href} className={`${i === 0 ? "border-t border-line" : ""} ${l.className}`}><a href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-[1.05rem] font-medium text-ink-2 hover:text-ink">{l.label}</a></li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
