/** Sections are static: the page has one authored motion (the hero conversation). These wrappers only keep layout. */
export function Reveal({ children, className = "" }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return <div className={className}>{children}</div>;
}
export function StampIn({ children, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <div className={`inline-block ${className}`}>{children}</div>;
}
