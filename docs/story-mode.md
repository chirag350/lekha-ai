# Story mode: "A month at Vijaya Precision Works"

Decided 2026-12-04. Judges get the whole case for Lekha (the problem, the product, the build, the business) as one narrated story they can play from the landing page.

## The idea

One month at a small machine shop in Peenya, preceded by real field interviews that shaped the product. First, the story shares what we heard on the ground from an unlaunched packaged food brand (₹20,000 FSSAI fine), a campus canteen and hostel mess (physical paper supplier bills and compliance notices), workshop owners (43B(h) & missing credit), and drivers/staff (Hindi/Kannada voice and PIN control). Then it walks through twenty bills at Vijaya's fictional machine shop—six of them with a real GST rule or compliance deadline problem caught by Lekha—and invites the viewer into the live demo businesses.

- **Vijaya and her shop are made up and say so on the cover.** The rules, deadlines and penalties are real, and every rupee comes from the labelled demo business *Demo: Vijaya Precision Works* (`pnpm gauntlet`, 6/6). The return month is November 2026, so the story uses the demo's own calendar.
- **The highlighter reads along.** The narrated text sits on the left; the sentence being spoken gets the marker stroke, exactly like the brand's "highlighter on a bill". Click any sentence to hear it again. The scene on the right (real bills, Lekha's cards, the e-way bill, the notice, the return) changes on the same sentence.
- **Voiced by Sarvam Bulbul, as a small cast:** a narrator, Lekha's own voice for her messages, Vijaya's Kannada voice note, and Lekha's Kannada voice for café consent. The audio is made once with `pnpm story:voice` and served as static files, so it plays instantly, costs nothing per visitor and never exposes the key. With no audio files, or the sound off, the story still plays at reading pace.
- **Day and night.** The "before" chapter happens after hours, on the dark band. When Vijaya starts sending bills to Lekha the room turns to daylight. The "What's next" demo card closes on the band.
- **The story stops for your PIN.** At the return, Lekha waits for a person's yes, so the story waits for the judge to type the demo PIN (`2468`). They can skip it.

## Chapters

| # | Act | Chapter | Covers |
|---|---|---|---|
| 1 | What owners told us | What we heard on the ground | Real field interviews (`src/story/research.ts`: ₹20,000 FSSAI fine on an unlaunched packaged food brand, canteen & mess paper bills + notices, 43B(h), voice/PIN) |
| 2 | Before | Bills in a bag | The problem (plastic bag bills, fines, delayed supplier credit) |
| 3 | November | Sun 1 Nov: The first bill | Bill reading (Shakti Steel ₹1,41,600) + forwarded notice renewal deadline (2 Jan) |
| 4 | November | Fri 6 Nov: Missing supplier bill | Credit Guard (Hosur ₹54,000 + Diwali lunch ₹3,825 s.17(5)(b)(i)) & supplier reminder |
| 5 | November | Sun 15 Nov: A faded receipt | Never guess; Kannada voice note (`SG 4471`) |
| 6 | November | Mon 23 Nov: A GST notice and a tax email | Notice Triage (DRC-01C ₹30,800 → ₹20,000 explained, ₹10,800 DRC-03) + TDS email |
| 7 | November | Thu 26 Nov: An e-way bill is about to expire | Truck Shield (₹5,00,000 shipment / ₹1,80,000 fine + 190-day delivery note) |
| 8 | November | Mon 30 Nov: Help at JanAI Café | Assisted mode at CSC / typing shop / kiosk (Kannada spoken consent + Owner PIN + receipt) |
| 9 | November | Fri 11 Dec: Vijaya reviews her GST return | Return (₹52,524 ITC, ₹97,092 payable; ₹54,000 waiting on Hosur), PIN `2468` gate & downloads |
| 10 | For Judges | How Lekha is built | 7 Lyzr agents vs. deterministic TypeScript GST/compliance engine |
| 11 | For Judges | Measured eval results | Recorded scorecard from `evals/results/latest.json` + `/evals` link |
| 12 | For Judges | Pricing and unit economics | Free (₹0/mo) and Lekha Pro (₹400/mo or ₹4,200/yr) + modeled ~₹40–60/mo COGS (~85% gross margin) |
| 13 | What's next | Try a demo business | Direct links to Vijaya Precision Works, Annapoorna Canteen & `/evals` |

## Where it lives

- `/story`: full screen story mode. `/story#hosur` or `/story#architecture` opens a chapter (`/judges` redirects to `/story#architecture`). `/story?read=1` shows the whole story on one page (no audio, everything visible; also the no-JS and accessibility version).
- Landing page: a "Watch the story" / "Story mode" button in the header and hero, **"For Judges"** in the header pointing to `/story#architecture`, a "A month at Vijaya's shop" section (`Month.tsx`), and the story link in the footer.

## Files

- `src/story/script.ts`: every chapter, sentence, voice and scene cue (13 chapters across 5 acts).
- `src/story/research.ts`: the "What owners told us" informal discovery interview notes (privacy-preserving, no city/university/state recorded).
- `src/story/voice-manifest.json`: written by `pnpm story:voice` (file and length of every line). A line whose text no longer matches its recording plays silently at reading pace until it is re-recorded.
- `src/story/runtime.ts`: the story's computed durations (`shopStoryMs()`, `fullStoryMs()`, `storyMinutes()`, `formatDuration()`), shown on the landing page and story cover.
- `public/story/voice/*.mp3`: the narration, one file per sentence, named by a hash of its text, so only changed lines are regenerated.
- `scripts/story-voice.ts`: Sarvam Bulbul generation.
- `src/components/story/`: `StoryMode` (player, cover, chapter list, timeline), `Scenes` (one scene per chapter, drawn on a 520 × 560 sheet and scaled to the stage), `StoryRead` (one page), `parts` (bill, chat card, PIN pad), `story.css`.
- Landing: `src/components/marketing/Month.tsx`, plus the header button, the hero link, and the footer link.
- `src/app/story/page.tsx`.

## Controls

Space play/pause · ← → previous/next line · Shift + ← → previous/next chapter · M sound · 1×/1.25×/1.5× speed · chapter list · Esc closes overlays. Reduced motion: scenes show their finished state, the highlight still follows the voice.

## Copy rules

Plain everyday English, short sentences, concrete things (lathes, coolant, thermal paper). Informal discovery interviews are separated from simulated shops, and published evals are shown on `/evals` and `/story#architecture`. Simulated things say SIMULATED.

## Narration

`pnpm story:voice` records every line with Sarvam Bulbul (`bulbul:v4-flash` with `enable_preprocessing: true` and pre-synthesis number/code normalization) and trims/evens loudness via ffmpeg. The cast lives in `CAST` in `src/story/script.ts`: narrator `shubh_en_audiobook` at pace 1.06, Lekha `aparna_en_companion` at pace 1.12, Vijaya `chaitra_kn_conversation` at pace 1.1, and the café consent `suchitra_kn_narration` at pace 1.1. Total lengths are computed dynamically from `src/story/voice-manifest.json` via `shopStoryMs()` (shop walkthrough) and `fullStoryMs()` (including the For Judges act).

## Before the finale

1. Play the story once end to end with sound on the presenting laptop.
2. If you edit any line in `src/story/script.ts` or `src/story/research.ts`, run `pnpm story:voice` and commit `public/story/voice/` and `src/story/voice-manifest.json` together.
