/** A feature tile: a short title, one line of why, then the real screen in a tray. */
export function Tile({ title, sub, children, className = "" }: { title: string; sub: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col rounded-[24px] bg-card p-4 ring-1 ring-line sm:p-6 ${className}`}>
      <h3 className="text-[1.4rem] font-semibold leading-tight tracking-[-0.02em] text-ink">{title}</h3>
      <p className="mt-2 max-w-[34rem] text-[0.98rem] leading-relaxed text-ink-2">{sub}</p>
      <div className="mt-4 flex flex-1 flex-col">{children}</div>
    </div>
  );
}

/** The tray the real UI sits in, so it reads as a screen, not a drawing. */
export function Tray({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`overflow-hidden rounded-2xl bg-ground ring-1 ring-line ${className}`}>{children}</div>;
}
