/**
 * Story mode script: "A month at Vijaya Precision Works".
 *
 * Every line here is both the text on screen and what the narrator says (`say` when the spoken form differs,
 * e.g. rupees in words). Scenes change on the same line index (src/components/story/Scenes.tsx).
 * Vijaya and her shop are made up; every rupee comes from the labelled demo business that `pnpm gauntlet`
 * seeds and checks (6/6). After editing a line, run `pnpm story:voice` to re-record only what changed.
 */
import { RESEARCH_IS_DRAFT, TALKS } from "./research";

export type Voice = "narrator" | "lekha" | "vijaya" | "lekha_kn";
export type Line = {
  text: string;
  /** Spoken form, when it differs from what's on screen. */
  say?: string;
  voice?: Voice;
  /** Language of the text (Kannada lines get a gloss). */
  lang?: "en" | "kn";
  /** English meaning of a Kannada line. */
  gloss?: string;
};
export type Act = "before" | "month" | "how" | "build" | "next";
export type Chapter = {
  id: string;
  act: Act;
  title: string;
  /** A day in the demo's calendar, shown as a diary date. */
  day?: { d: number; dow: string; mon: string };
  lines: Line[];
  /** Small print under the text: the law, the source, what's simulated. */
  fine?: string;
  /** The hackathon form question this chapter answers. */
  form?: string;
  /** The story waits after this line for the viewer's PIN. */
  gate?: number;
  draft?: boolean;
};

/** Sarvam Bulbul voices for each part (bulbul:v4-flash). Changing one re-records its lines. */
export const CAST: Record<Voice, { speaker: string; lang: "en-IN" | "kn-IN"; pace?: number }> = {
  narrator: { speaker: "shubh_en_narration", lang: "en-IN", pace: 1.15 },
  lekha: { speaker: "simran_hi_assistant", lang: "en-IN", pace: 1.05 },
  vijaya: { speaker: "chaitra_kn_conversation", lang: "kn-IN" },
  lekha_kn: { speaker: "suchitra_kn_narration", lang: "kn-IN" },
};

export const ACTS: Record<Act, string> = {
  before: "Before",
  month: "November",
  how: "How it works",
  build: "The build",
  next: "What's next",
};

export const DEMO_PIN = "1234";

export const CHAPTERS: Chapter[] = [
  {
    id: "bag", act: "before", title: "The bag under the counter",
    lines: [
      { text: "Vijaya runs a machine shop in Peenya, in the north of Bengaluru." },
      { text: "Two lathes, a milling machine and eleven people, making shafts and gears for bigger factories." },
      { text: "Every bill goes into a plastic bag under the counter. Once a month, her accountant turns the bag into a GST return." },
      { text: "Owners like her lose fifteen to twenty hours a month to this paperwork, and most mistakes surface only after they've cost money." },
      { text: "This month, twenty bills go into the bag. Five of them hide a problem, and a sixth is on its way from the tax department." },
    ],
    fine: "15–20 hours a month, ₹1,500–3,000 per return and 8–12% of yearly profit are estimates quoted in our pitch deck. Vijaya and her shop are made up; the rules are real.",
  },
  {
    id: "send", act: "month", title: "This month, she sends them", day: { d: 1, dow: "Sun", mon: "Nov" },
    lines: [
      { text: "This month, she tries something else. Each bill, the day it arrives, goes to Lekha as a photo." },
      { text: "Lekha reads the seller, the GST number, the bill number and the tax, and sends back what it read." },
      { voice: "lekha", text: "Shakti Steel Stockists, bill SSS/2211, ₹1,41,600. Is this right?",
        say: "Shakti Steel Stockists. One lakh, forty-one thousand, six hundred rupees. Is this right?" },
      { text: "She taps yes. That's all she does for this bill." },
    ],
    fine: "Lekha is live on Telegram and the web today. WhatsApp is built and waiting on Meta's review.",
  },
  {
    id: "hosur", act: "month", title: "The supplier who didn't file", day: { d: 6, dow: "Fri", mon: "Nov" },
    lines: [
      { text: "Castings arrive from Hosur Castings in Tamil Nadu: ₹3,00,000 of iron, and ₹54,000 of GST on top.",
        say: "Castings arrive from Hosur Castings in Tamil Nadu. Three lakh rupees of iron, and fifty-four thousand rupees of GST on top." },
      { text: "She can take that GST off her own tax. It's called input tax credit, but she only gets it once the supplier files its return." },
      { text: "Lekha checks. Hosur Castings hasn't filed." },
      { text: "So Lekha tells her what's at stake, ₹54,000, and writes a polite reminder to the supplier.",
        say: "So Lekha tells her what's at stake, fifty-four thousand rupees, and writes a polite reminder to the supplier." },
      { text: "She approves it and sends it from her own phone. Lekha never writes to a supplier by itself." },
    ],
    fine: "CGST Act s.16(2)(aa) and Rule 36(4): credit only for bills that show in your GSTR-2B. A supplier's status comes from a GSTR-2B upload or a person, never a guess.",
  },
  {
    id: "lunch", act: "month", title: "The Diwali lunch", day: { d: 10, dow: "Tue", mon: "Nov" },
    lines: [
      { text: "For Diwali, Vijaya fed the whole team: eighty-five plates from Annapoorna Caterers, with ₹3,825 of GST on the bill.",
        say: "For Diwali, Vijaya fed the whole team. Eighty-five plates from Annapoorna Caterers, with three thousand, eight hundred and twenty-five rupees of GST on the bill." },
      { text: "Most owners would claim that back like any other bill. The law says no. Food for staff is blocked credit." },
      { text: "Claim it anyway, and it comes back later as a notice, with interest." },
      { text: "Lekha keeps it out of the return and shows her the law. She can still claim an exception, but she has to say why." },
    ],
    fine: "CGST Act s.17(5)(b)(i). An override is saved with its reason and the name of the person who made it.",
  },
  {
    id: "faded", act: "month", title: "The bill nobody could read", day: { d: 15, dow: "Sun", mon: "Nov" },
    lines: [
      { text: "This bill from Sri Ganesh Hardware is on thermal paper, and the bill number has faded away." },
      { text: "Lekha reads every bill twice. This time, the two readings don't even agree on the tax." },
      { text: "A clerk that guesses is worse than no clerk. So Lekha asks." },
      { voice: "lekha", text: "I can't read the bill number on this one. Can you type it, or send me a voice note?" },
      { voice: "vijaya", lang: "kn", text: "ಬಿಲ್ ನಂಬರ್ SG 4471 ಅಂತ ಇದೆ.", say: "ಬಿಲ್ ನಂಬರ್ ಎಸ್ ಜಿ ನಾಲ್ಕು ನಾಲ್ಕು ಏಳು ಒಂದು ಅಂತ ಇದೆ.", gloss: "It says bill number SG 4471." },
      { text: "She answers in Kannada, with oil on her hands. Lekha fills in the number, and asks her to check the tax." },
    ],
    fine: "Voice notes are turned into text by Sarvam Saaras v4, in English, Hindi or Kannada. A field the two readings disagree on is always asked, never filled in.",
  },
  {
    id: "notice", act: "month", title: "A letter about September", day: { d: 23, dow: "Mon", mon: "Nov" },
    lines: [
      { text: "Then a notice arrives, a DRC-01C about September. It says she claimed ₹30,800 more credit than her suppliers' filings show.",
        say: "Then a notice arrives about September. It says she claimed thirty thousand, eight hundred rupees more credit than her suppliers' filings show." },
      { text: "She has seven days to explain it or pay it back. Until she does, the portal won't let her file her next sales return." },
      { text: "Lekha goes back through September. ₹2,000 is tax she paid herself on a transport bill. ₹18,000 is a steel bill the supplier filed a month late.",
        say: "Lekha goes back through September. Two thousand rupees is tax she paid herself on a transport bill. Eighteen thousand is a steel bill the supplier filed a month late." },
      { text: "Only ₹10,800 is really owed. Lekha drafts the reply, and her accountant checks it and signs.",
        say: "Only ten thousand, eight hundred rupees is really owed. Lekha drafts the reply, and her accountant checks it and signs." },
    ],
    fine: "CGST Rules 88D (reply in DRC-01C Part B, or pay through DRC-03) and 59(6). Notice Triage drafts; an accountant signs.",
  },
  {
    id: "trucks", act: "month", title: "Two trucks", day: { d: 26, dow: "Thu", mon: "Nov" },
    lines: [
      { text: "A truck leaves for Pune, 860 km away, with ₹5,00,000 of shafts and ₹90,000 of GST on the bill.",
        say: "A truck leaves for Pune with five lakh rupees of shafts, and ninety thousand rupees of GST on the bill." },
      { text: "It carries an e-way bill, a permit that runs out on a set day. The truck is running late, and the permit ends tonight." },
      { text: "If it's stopped after that, the goods are held and the penalty is twice the tax: ₹1,80,000.",
        say: "If it's stopped after that, the goods are held, and the penalty is twice the tax. One lakh, eighty thousand rupees." },
      { text: "A permit can only be extended in the eight hours either side of its end. Lekha warns her inside that window. One tap, and it's extended." },
      { text: "A second truck is booked on a challan dated 190 days ago. That's too old for an e-way bill, and Lekha says so before anything is loaded.",
        say: "A second truck is booked on a challan dated a hundred and ninety days ago. That's too old for an e-way bill, and Lekha says so before anything is loaded." },
    ],
    fine: "Rule 138(10): extend within 8 hours before or after expiry. Section 129: 200% of the tax when the owner comes forward. No e-way bill on documents over 180 days old (GSTN, from 1 Jan 2025). E-way bills here are SIMULATED.",
  },
  {
    id: "cafe", act: "month", title: "The JanAI Café", day: { d: 30, dow: "Mon", mon: "Nov" },
    lines: [
      { text: "On the thirtieth, road digging cuts the internet cable on Vijaya's street. Again." },
      { text: "She walks to the JanAI Café by the bus stop, where an operator uploads bills for owners who can't, or would rather not, do it on a phone." },
      { text: "First, the consent is played in her own language." },
      { voice: "lekha_kn", lang: "kn", text: "ನಿಮ್ಮ PIN ಇಲ್ಲದೆ ಏನೂ ಉಳಿಸುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದಿಲ್ಲ, ಫೈಲ್ ಮಾಡುವುದಿಲ್ಲ.", say: "ನಿಮ್ಮ ಪಿನ್ ಇಲ್ಲದೆ ಏನೂ ಉಳಿಸುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದಿಲ್ಲ, ಫೈಲ್ ಮಾಡುವುದಿಲ್ಲ.", gloss: "Nothing is saved, sent or filed without your PIN." },
      { text: "The operator does the work, but every step waits for Vijaya's own PIN, and a receipt for it lands on her phone." },
    ],
    fine: "Every assisted step is in the audit log with the operator, the owner and the time the PIN was checked. Five wrong PINs lock the business for 15 minutes.",
  },
  {
    id: "return", act: "month", title: "The return", day: { d: 11, dow: "Fri", mon: "Dec" },
    gate: 3,
    lines: [
      { text: "By the eleventh of December, November's return is ready, and nobody typed it." },
      { text: "The sums are done by tested code, not by the AI: ₹59,616 of tax on her sales, ₹52,524 of credit, ₹7,092 to pay.",
        say: "The sums are done by tested code, not by the AI. Fifty-nine thousand, six hundred and sixteen rupees of tax on her sales. Fifty-two thousand, five hundred and twenty-four of credit. Seven thousand and ninety-two to pay." },
      { text: "Every number opens the bills behind it. Hosur's ₹54,000 waits until they file, and the Diwali lunch stays out.",
        say: "Every number opens the bills behind it. Hosur's fifty-four thousand waits until they file, and the Diwali lunch stays out." },
      { text: "Nothing is filed without a person's yes. Vijaya gives hers with her PIN. Now Lekha is waiting for yours: the demo PIN is 1234.",
        say: "Nothing is filed without a person's yes. Vijaya gives hers with her PIN. Now Lekha is waiting for yours. The demo PIN is one, two, three, four." },
      { text: "Filed, on our mock GST portal, and labelled as simulated." },
    ],
    fine: "GSTR-1 due 11 Dec, GSTR-3B due 20 Dec. Set-off follows CGST Act s.49 and Rule 88A. Filing is SIMULATED.",
  },
  {
    id: "tally", act: "month", title: "What the month was carrying", day: { d: 20, dow: "Sun", mon: "Dec" },
    lines: [
      { text: "So here's what was in the bag." },
      { text: "₹54,000 of credit nobody was chasing. A ₹1,80,000 penalty that never happened, and a truck that never left on an old challan.",
        say: "Fifty-four thousand rupees of credit nobody was chasing. A one lakh, eighty thousand rupee penalty that never happened, and a truck that never left on an old challan." },
      { text: "₹20,000 she didn't have to pay back, and ₹3,825 she was never allowed to claim.",
        say: "Twenty thousand rupees she didn't have to pay back, and three thousand, eight hundred and twenty-five she was never allowed to claim." },
      { text: "Her part was twenty photos, one voice note, and her PIN when it mattered." },
    ],
    fine: "Amounts from the demo business, checked by pnpm gauntlet (6/6 caught). They show what was at stake, not savings measured at a real shop.",
  },
  {
    id: "idea", act: "how", title: "The idea",
    form: "Brief explanation of the idea, and what makes it innovative",
    lines: [
      { text: "That's the idea. Lekha is a compliance and tax clerk that lives in the chat app an owner already uses." },
      { text: "She sends whatever she has: a photo, a PDF, a voice note, or a forwarded tax mail. There are no forms." },
      { text: "Lekha reads it, checks it against the law, tracks her deadlines across GST, FSSAI, PF, TDS and licences, and drafts the paperwork. A person says yes before anything goes out." },
      { text: "What's new is the order. Most software waits for the owner to type, then reports at month-end. Lekha reads first, warns early, and leaves manual control in the owner's hands." },
    ],
  },
  {
    id: "inside", act: "how", title: "Inside one bill",
    form: "What tech stack and tools did you use?",
    lines: [
      { text: "Behind the chat, every bill and tax mail passes through ten Lyzr agents, each with one job." },
      { text: "A reader pulls out the fields, and a verifier reads them again. Where they disagree, Lekha asks." },
      { text: "Credit Guard checks suppliers, Truck Shield checks trips, Inbox reads tax mail, and Compliance Rules answers only from dated, sourced rules." },
      { text: "None of them does the tax maths or due dates. That's plain code with tests, so the same bill always gives the same number." },
    ],
  },
  {
    id: "stack", act: "how", title: "What it's made of",
    form: "What tech stack, tools and dataset did you use?",
    lines: [
      { text: "A machine shop works from a bill of materials. Here's ours." },
      { text: "Lyzr runs the agents. Vision models read bills through OpenRouter, with a fallback if one provider fails." },
      { text: "Sarvam does the voice. Saaras turns voice notes into text, and Bulbul speaks. Bulbul is telling you this story." },
      { text: "The app is Next.js and TypeScript on Postgres, with a queue that retries whatever fails." },
      { text: "There's no public dataset of Indian small-business bills, so we built our own test sets, and a library of forty-eight dated, sourced compliance and GST rules." },
    ],
    fine: "Test sets: 50 synthetic sample bills with an answer key, 30 rule questions (6 are traps outside the library), 10 notices, and the 20-bill month in this story. Targets (a bill read in under 15 s, 90%+ fields right, every answer cited or \"not sure\") stay targets until a full keyed run is recorded.",
  },
  {
    id: "build", act: "build", title: "What broke while we built it",
    form: "What we did, what went wrong, and what we changed",
    lines: [
      { text: "Plenty broke on the way." },
      { text: "Our first reader invented numbers it couldn't see. Now a second reading has to agree, and anything they disagree on becomes a question." },
      { text: "We were tempted to make the demo look fully checked. Instead we wrote a rule: if Lekha doesn't know, it says not checked yet." },
      { text: "WhatsApp asked us to wait: opening an AI bot to everyone takes weeks of review by Meta. So it's built and switched off, and Lekha runs on Telegram and the web." },
      { text: "And our six-mistake test passed one day and failed the next, because a bill in it got a day older. Now it checks the rule, not the date." },
    ],
  },
  {
    id: "talked", act: "build", title: "Who we talked to",
    form: "Did you talk to any MSME owners or users while building?",
    draft: RESEARCH_IS_DRAFT,
    lines: [
      { text: "We didn't run formal interviews. We did talk to people who live with this paperwork." },
      ...TALKS.map((t) => ({ text: t.said })),
    ],
    fine: "Informal conversations, not research. A 90-day pilot with accountants and their clients is the next step.",
  },
  {
    id: "business", act: "next", title: "Who pays, and how it grows",
    form: "How would this scale or sustain itself beyond the hackathon?",
    lines: [
      { text: "Owners start free with compliance tracking, reminders and draft returns. Accountants pay, ₹99 to ₹149 per client a month, because they get the hours back.",
        say: "Owners start free with compliance tracking, reminders and draft returns. Accountants pay, ninety-nine to a hundred and forty-nine rupees per client a month, because they get the hours back." },
      { text: "Owners who want voice and unlimited scale pay ₹399 a month on Plus. We aim to serve one business for about ₹60 a month.",
        say: "Owners who want voice and unlimited scale pay three hundred and ninety-nine rupees a month on Plus. We aim to serve one business for about sixty rupees a month." },
      { text: "Accountants bring their clients and earn a commission. We start with three accountants and ten businesses for ninety days, then trade bodies, transporter unions and JanAI Cafés." },
      { text: "Growing is mostly configuration: a language is one file of messages, and the mock portal is one connector a licensed provider can replace." },
    ],
    fine: "Launch pricing: Starter Free (₹0) · Owner Plus ₹399/month (₹299/mo billed yearly) · Accountant ₹99/client/month (₹149 Pro) · Referral ₹200 on first approved return + 20% of Plus for 12 months (payouts simulated).",
  },
  {
    id: "team", act: "next", title: "Who built it",
    lines: [
      { text: "Lekha was built by Arnav Singh, Chirag Lamba, Aarav Srivastava and Neerav Takkar. Team wrapchiktech." },
      { text: "Everything in this story is running now. Open Vijaya's shop and find the six problems yourself, or send Lekha a bill of your own. A lunch receipt will do." },
    ],
  },
];

export const TEAM = ["Arnav Singh", "Chirag Lamba", "Aarav Srivastava", "Neerav Takkar"];

/** The words the voice actually says for a line. */
export const spoken = (l: Line) => l.say ?? l.text;
