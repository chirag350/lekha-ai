import { Reveal } from "./Reveal";
const LINES = [
  { lang: "kn", tag: "ಕನ್ನಡ", text: "ಈ ತಿಂಗಳು ನನ್ನ ಕ್ರೆಡಿಟ್ ಎಷ್ಟು ಅಪಾಯದಲ್ಲಿದೆ?" },
  { lang: "hi", tag: "हिन्दी", text: "इस महीने मेरा कितना क्रेडिट खतरे में है?" },
  { lang: "en", tag: "English", text: "How much of my credit is at risk this month?" },
];
const BARS = [6, 12, 20, 14, 26, 18, 9, 22, 30, 16, 10, 24, 28, 12, 8, 18, 22, 11, 15, 7, 19, 25, 13, 9];

/** One question, heard in three languages: a voice note on top, what Lekha heard below. */
export function VoiceWave({ label }: { label: string }) {
  return (
    <Reveal className="overflow-hidden rounded-2xl bg-card ring-1 ring-line">
      <div className="flex items-center gap-3 bg-ground px-4 py-2.5">
        <span className="speak flex h-7 flex-1 items-center gap-[3px]" aria-hidden="true">
          {BARS.map((h, i) => <span key={i} className="w-[3px] rounded-full bg-ink/70" style={{ height: h, "--i": i % 9 } as React.CSSProperties} />)}
        </span>
        <span className="mono text-[0.72rem] text-ink-3">0:04</span>
      </div>
      <div className="border-t border-line px-4 pt-2.5 text-[0.78rem] font-medium text-ink-3">{label}</div>
      <ul className="px-4 pb-2">
        {LINES.map((l, i) => (
          <li key={l.lang} lang={l.lang} style={{ "--i": i * 1.6 } as React.CSSProperties} className="rv grid grid-cols-[3.75rem_1fr] items-baseline gap-2 py-1.5 text-[0.92rem] leading-snug">
            <span className="text-[0.72rem] text-ink-3">{l.tag}</span>{l.text}
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
