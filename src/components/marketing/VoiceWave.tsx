const LINES = [
  { lang: "kn", tag: "ಕನ್ನಡ", text: "ಈ ತಿಂಗಳು ನನ್ನ ಕ್ರೆಡಿಟ್ ಎಷ್ಟು ಅಪಾಯದಲ್ಲಿದೆ?" },
  { lang: "hi", tag: "हिन्दी", text: "इस महीने मेरा कितना क्रेडिट खतरे में है?" },
  { lang: "en", tag: "English", text: "How much of my credit is at risk this month?" },
];
const BARS = [6, 12, 20, 14, 26, 18, 9, 22, 30, 16, 10, 24, 28, 12, 8, 18, 22, 11, 15, 7, 19, 25, 13, 9, 6, 14, 20, 10];

/** One question, heard in three languages: a voice note on the left, what Lekha heard on the right. */
export function VoiceWave({ label }: { label: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="flex items-center gap-3 bg-band px-4 py-3">
        <span className="speak flex h-8 flex-1 items-center gap-[3px]" aria-hidden="true">
          {BARS.map((h, i) => <span key={i} className="w-[3px] rounded-full bg-band-ink/80" style={{ height: h, "--i": i % 9 } as React.CSSProperties} />)}
        </span>
        <span className="mono text-[0.75rem] text-band-ink/70">0:04</span>
      </div>
      <div className="px-4 py-3 text-[0.8rem] font-medium text-ink-3">{label}</div>
      <ul className="divide-y divide-line border-t border-line">
        {LINES.map((l) => (
          <li key={l.lang} lang={l.lang} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-2 px-4 py-2.5 text-[1.02rem] leading-snug">
            <span className="text-[0.78rem] text-ink-3">{l.tag}</span>{l.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
