/**
 * Three sticker exclamation marks, fanned out: yellow fill, thick ink outline, hard shadow.
 * The loud punctuation for headlines that should shout. Decorative: hidden from screen readers.
 */
export function Bangs({ className = "", tone = "mark" }: { className?: string; tone?: "mark" | "ink" | "white" }) {
  const fill = tone === "mark" ? "var(--mark)" : tone === "ink" ? "var(--ink)" : "#fff";
  const stroke = tone === "ink" ? "var(--mark)" : "var(--ink)";
  const bang = (x: number, r: number, s: number) => (
    <g style={{ transform: `translate(${x}px, 0) rotate(${r}deg) scale(${s})` }}>
      {/* hard offset shadow, then the mark itself */}
      <g transform="translate(3 3)" fill={stroke}>
        <path d="M6 2 L22 2 L18 46 L10 46 Z" /><circle cx="14" cy="58" r="7" />
      </g>
      <g fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round">
        <path d="M6 2 L22 2 L18 46 L10 46 Z" /><circle cx="14" cy="58" r="7" />
      </g>
    </g>
  );
  return (
    <svg viewBox="-6 -8 92 80" className={`bangs inline-block h-[0.95em] w-auto overflow-visible align-[-0.08em] ${className}`} aria-hidden="true">
      <g>{bang(0, -14, 0.92)}</g>
      <g>{bang(26, 4, 1.05)}</g>
      <g>{bang(54, 18, 0.85)}</g>
    </svg>
  );
}
