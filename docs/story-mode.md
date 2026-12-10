# Story mode: "A month at Vijaya Precision Works"

Decided 2026-12-04. Judges get the whole case for Lekha (the problem, the product, the build, the business) as one narrated story they can play from the landing page.

## The idea

One month at a small machine shop in Peenya, told the way it really goes: twenty bills, six of them with a problem nobody has seen yet. Each problem is a real GST rule with a real deadline or penalty, and each one is caught by a part of Lekha that exists today. Then the story turns round and shows how it was built, what broke, who it was built for, and how it pays for itself.

- **Vijaya and her shop are made up and say so on the cover.** The rules, deadlines and penalties are real, and every rupee comes from the labelled demo business *Demo: Vijaya Precision Works* (`pnpm gauntlet`, 6/6). The return month is November 2026, so the story uses the demo's own calendar.
- **The highlighter reads along.** The narrated text sits on the left; the sentence being spoken gets the marker stroke, exactly like the brand's "highlighter on a bill". Click any sentence to hear it again. The scene on the right (real bills, Lekha's cards, the e-way bill, the notice, the return) changes on the same sentence.
- **Voiced by Sarvam Bulbul, as a small cast:** a narrator, Lekha's own voice for her messages, and Vijaya's Kannada voice note. The audio is made once with `pnpm story:voice` and served as static files, so it plays instantly, costs nothing per visitor and never exposes the key. With no audio files, or the sound off, the story still plays at reading pace.
- **Day and night.** The "before" chapter happens after hours, on the dark band. When Vijaya starts sending bills to Lekha the room turns to daylight. The finale goes back to the band.
- **The story stops for your PIN.** At the return, Lekha waits for a person's yes, so the story waits for the judge to type the demo PIN (2468). They can skip it.

## Chapters

| # | Part | Chapter | Answers |
|---|---|---|---|
| 1 | Before | The bag under the counter | The problem (₹20,000 FSSAI fine, ₹100–200/day penalties, ₹54,000 frozen credit) |
| 2 | November | Sun 1 Nov: She sends the first bill | How it works |
| 3 | November | Fri 6 Nov: The supplier who didn't file (₹54,000) | Credit Guard |
| 4 | November | Tue 10 Nov: The Diwali lunch (₹3,825, s.17(5)) | Blocked credit |
| 5 | November | Sun 15 Nov: The bill nobody could read (Kannada voice note) | Never guess; voice |
| 6 | November | Mon 23 Nov: A letter about September (DRC-01C ₹30,800) | Notice Triage |
| 7 | November | Thu 26 Nov: Two trucks (₹1,80,000 s.129; 180-day challan) | Truck Shield |
| 8 | November | Mon 30 Nov: The JanAI Café | Assisted mode |
| 9 | December | Fri 11 Dec: The return (PIN gate) | Return (₹1,49,616 tax, ₹52,524 ITC, ₹97,092 payable); approval |
| 10 | December | Sun 20 Dec: What the month was carrying (₹2,57,825 at stake) | Impact |
| 11 | How it works | The idea | Form: brief explanation, what's new |
| 12 | How it works | 7 Lyzr agents & deterministic TS core | Form: tech |
| 13 | How it works | What it's made of (bill of materials) | Form: tech stack, tools, dataset |
| 14 | The build | What broke, and what we changed | What we did, problems solved |
| 15 | The build | Who we talked to | Form: MSME conversations |
| 16 | Next | Who pays, and how it grows | Form: scale and business model |
| 17 | Next | Who built it | Team, try it yourself |

A "For judges" index in the chapter list jumps straight to the four form answers.

## Where it lives

- `/story`: full screen story mode. `/story#hosur` opens a chapter. `/story?read=1` shows the whole story on one page (no audio, everything visible; also the no-JS and accessibility version).
- Landing page: a "Story mode" button in the header, a "Play the story" link in the hero, a new "The month" section after the figures (the six problems as a ledger, each opening its chapter), and the team in the footer.

## Files

- `src/story/script.ts`: every chapter, sentence, voice and scene cue (English).
- `src/story/research.ts`: the "who we talked to" notes. **`RESEARCH_IS_DRAFT` is on**: the text is a placeholder and the page shows "Draft: the team will replace this" until the team writes its own notes and turns the flag off.
- `src/story/voice-manifest.json`: written by `pnpm story:voice` (file and length of every line). A line whose text no longer matches its recording plays silently at reading pace until it is re-recorded.
- `src/story/runtime.ts`: the story's length, shown on the landing page ("9 min, with sound").
- `public/story/voice/*.mp3`: the narration, one file per sentence, named by a hash of its text, so only changed lines are regenerated.
- `scripts/story-voice.ts`: Sarvam Bulbul generation.
- `src/components/story/`: `StoryMode` (player, cover, chapter list, timeline), `Scenes` (one scene per chapter, drawn on a 520 × 560 sheet and scaled to the stage), `StoryRead` (one page), `parts` (bill, chat card, PIN pad), `story.css`.
- Landing: `src/components/marketing/Month.tsx` (the six problems as a ledger), plus the header button, the hero line and the footer team line.
- `src/app/story/page.tsx`.

## Controls

Space play/pause · ← → previous/next line · Shift + ← → previous/next chapter · M sound · 1×/1.25×/1.5× speed · chapter list · Esc closes overlays. Reduced motion: scenes show their finished state, the highlight still follows the voice.

## Copy rules

Plain everyday English, short sentences, concrete things (lathes, coolant, thermal paper). Real field interviews are separated from simulated shops, and published evals replace placeholders on `/evals` & `/judges`. Simulated things say SIMULATED.

## Narration

`pnpm story:voice` records every line with Sarvam Bulbul (`bulbul:v4-flash` with `enable_preprocessing: true` and pre-synthesis number/code normalization) and trims/evens loudness via ffmpeg. The cast lives in `CAST` in `src/story/script.ts`: narrator `dev_en_conversational` at pace 1.14, Lekha `aparna_en_companion` at pace 1.12, Vijaya `chaitra_kn_conversation`, and the café consent `suchitra_kn_narration`. Total: 6 min 30 s of static speech MP3s.

## Before the finale

1. Replace the three notes in `src/story/research.ts` with what the team really heard, set `RESEARCH_IS_DRAFT = false`, run `pnpm story:voice`.
2. Play the story once end to end with sound on the presenting laptop.
3. Commit `public/story/voice/` and `src/story/voice-manifest.json` together with any script change.
