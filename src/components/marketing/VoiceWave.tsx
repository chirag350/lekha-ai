import { Play } from "lucide-react";

const LINES = [
  { lang: "kn", text: "ಈ ತಿಂಗಳು ನನ್ನ ಕ್ರೆಡಿಟ್ ಎಷ್ಟು ಅಪಾಯದಲ್ಲಿದೆ?" },
  { lang: "hi", text: "इस महीने मेरा कितना क्रेडिट खतरे में है?" },
  { lang: "en", text: "How much of my credit is at risk this month?" },
];
const BARS = [6, 12, 20, 14, 26, 18, 9, 22, 30, 16, 10, 24, 28, 12, 8, 18, 22, 11, 15, 7, 19, 25, 13, 9, 6, 14, 20, 10];

/** A voice note as WhatsApp shows it, and the same question heard in three languages. */
export function VoiceWave() {
  return (
    <div className="rounded-xl bg-[var(--wa-wall)] p-4">
      <div className="ml-auto flex w-fit max-w-full items-center gap-3 rounded-2xl rounded-br-md bg-[var(--wa-out)] px-3 py-2.5">
        <Play className="size-5 shrink-0 fill-ink-2 text-ink-2" />
        <div className="flex h-8 items-center gap-[3px]" aria-hidden="true">
          {BARS.map((h, i) => <span key={i} className="w-[3px] rounded-full bg-ink-3/70" style={{ height: h }} />)}
        </div>
        <span className="tnum text-[0.75rem] text-ink-3">0:04</span>
      </div>
      <ul className="mt-3 space-y-2 rounded-2xl rounded-bl-md bg-white p-4">
        {LINES.map((l) => (
          <li key={l.lang} lang={l.lang} className="grid grid-cols-[2rem_1fr] items-baseline text-[1.05rem] leading-snug">
            <span className="text-[0.75rem] font-medium uppercase text-ink-3">{l.lang}</span>{l.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
