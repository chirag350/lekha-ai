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
  narrator: { speaker: "dev_en_conversational", lang: "en-IN", pace: 1.14 },
  lekha: { speaker: "aparna_en_companion", lang: "en-IN", pace: 1.12 },
  vijaya: { speaker: "chaitra_kn_conversation", lang: "kn-IN", pace: 1.1 },
  lekha_kn: { speaker: "suchitra_kn_narration", lang: "kn-IN", pace: 1.1 },
};

export const ACTS: Record<Act, string> = {
  before: "Before",
  month: "November",
  how: "How it works",
  build: "The build",
  next: "What's next",
};

export const DEMO_PIN = "2468";

export const CHAPTERS: Chapter[] = [
  {
    id: "bag", act: "before", title: "One bag, five portals, zero margin",
    lines: [
      { text: "Vijaya runs a machine shop in Peenya with twelve staff — two lathes and a milling machine." },
      { text: "Her invoices go into a plastic bag, while statutory deadlines — TDS, ESI, FSSAI Form D-1, MSME 43B(h), and municipal licences — sit in scattered portals and unread emails." },
      { text: "Missing even one compliance date triggers hundred-rupee-a-day penalties or a ₹20,000 licence shock, while unfiled supplier bills freeze cash credit.",
        say: "Missing even one compliance date triggers one hundred rupee a day penalties or a twenty thousand rupee licence shock, while unfiled supplier bills freeze cash credit." },
      { text: "This month, twenty bills plus forwarded compliance emails go into Lekha — hiding six real traps." },
    ],
    fine: "The ₹20,000 FSSAI penalty comes from our field interview with a campus canteen operator; Vijaya Precision Works is a simulated shop seeded with exact test numbers.",
  },
  {
    id: "send", act: "month", title: "Photos & forwarded mail, day one", day: { d: 1, dow: "Sun", mon: "Nov" },
    lines: [
      { text: "Now she drops each bill photo into chat the day it arrives, and forwards government mail to hi@lekhaai.xyz.",
        say: "Now she drops each bill photo into chat the day it arrives, and forwards government mail to Lekha's inbox." },
      { text: "Dual-pass OCR reads Shakti Steel for ₹1,41,600, while Inbox reads a pollution consent notice automatically.",
        say: "Dual-pass OCR reads Shakti Steel for one lakh, forty-one thousand, six hundred rupees, while Inbox reads a pollution consent notice automatically." },
      { voice: "lekha", text: "Shakti Steel Stockists, ₹1,41,600 — saved. Pollution consent ends 2 January; added to your compliance list.",
        say: "Shakti Steel Stockists, one lakh forty-one thousand six hundred rupees, saved. Pollution consent ends January second, added to your compliance list." },
      { text: "One tap confirms. On the web, she can add custom reminders, shift dates, or pause alerts anytime." },
    ],
    fine: "Live on Telegram and the web; WhatsApp Cloud API is built behind a feature switch. Mail triage auto-closes tasks when payment proof arrives.",
  },
  {
    id: "hosur", act: "month", title: "Unfiled supplier & blocked Diwali lunch", day: { d: 6, dow: "Fri", mon: "Nov" },
    lines: [
      { text: "Castings arrive from Hosur with ₹54,000 of GST, plus an ₹3,825 GST bill for the staff Diwali lunch.",
        say: "Castings arrive from Hosur with fifty-four thousand rupees of GST, plus three thousand, eight hundred and twenty-five rupees of tax on the staff Diwali lunch." },
      { text: "Credit Guard flags Hosur hasn't filed GSTR-1 yet, and blocks the lunch credit automatically under Section 17(5)." },
      { text: "Claiming food or unfiled suppliers triggers notices with interest. Lekha drafts Hosur's reminder instead." },
      { text: "Vijaya reviews and sends it from her phone. Lekha never messages suppliers without her approval." },
    ],
    fine: "CGST Act s.16(2)(aa), Rule 36(4), and s.17(5)(b)(i). Manual overrides are saved with reason and approver.",
  },
  {
    id: "faded", act: "month", title: "The faded thermal receipt", day: { d: 15, dow: "Sun", mon: "Nov" },
    lines: [
      { text: "A hardware receipt from Sri Ganesh arrives on faded thermal paper — the bill number is gone." },
      { text: "Lekha runs two readings; when they disagree, it never guesses digits." },
      { voice: "lekha", text: "I can't read the bill number cleanly. Type it, edit it on the web, or send a voice note?" },
      { voice: "vijaya", lang: "kn", text: "ಬಿಲ್ ನಂಬರ್ SG 4471 ಅಂತ ಇದೆ.", say: "ಬಿಲ್ ನಂಬರ್ ಎಸ್ ಜಿ ನಾಲ್ಕು ನಾಲ್ಕು ಏಳು ಒಂದು ಅಂತ ಇದೆ.", gloss: "It says bill number SG 4471." },
      { text: "She answers in Kannada by voice; Sarvam Saaras transcribes SG/4471 cleanly while tax confirmation stays manual." },
    ],
    fine: "Sarvam Saaras v4 transcribes English, Hindi, and Kannada voice notes. Disagreed fields always ask or open inline editing.",
  },
  {
    id: "notice", act: "month", title: "DRC-01C notice & TRACES alerts", day: { d: 23, dow: "Mon", mon: "Nov" },
    lines: [
      { text: "A DRC-01C notice lands demanding ₹30,800 within seven days — locking her next sales return — while a TRACES TDS short-payment lands by email.",
        say: "A D R C zero one C notice lands demanding thirty thousand, eight hundred rupees within seven days, locking her next sales return, while a TRACES T D S short payment lands by email." },
      { text: "Lekha reconciles September books: ₹2,000 reverse charge plus ₹18,000 late supplier filing leave only ₹10,800 payable.",
        say: "Lekha reconciles September books: two thousand rupees reverse charge plus eighteen thousand rupees late supplier filing leave only ten thousand, eight hundred rupees payable." },
      { text: "Part B is drafted for her review, the TRACES challan deadline goes onto her calendar, and if anything is ambiguous Lekha tells her to consult a qualified CA." },
    ],
    fine: "CGST Rules 88D and 59(6). Notice Triage drafts your evidence pack; when a rule is grey, Lekha recommends checking with a qualified CA or tax professional.",
  },
  {
    id: "trucks", act: "month", title: "Two trucks & the ₹1,80,000 highway fine", day: { d: 26, dow: "Thu", mon: "Nov" },
    lines: [
      { text: "A Pune shipment worth ₹5,00,000 has an e-way permit expiring tonight — stopping after cut-off carries a ₹1,80,000 Section 129 fine.",
        say: "A Pune shipment worth five lakh rupees has an e-way permit expiring tonight. Stopping after cut-off carries a one lakh, eighty thousand rupee fine." },
      { text: "Truck Shield warns inside the eight-hour extension window; one tap extends the permit." },
      { text: "A second truck carries a 190-day old challan; GST rules block documents older than 180 days, so Lekha halts loading first." },
      { text: "Both dispatches move cleanly, with zero road penalties." },
    ],
    fine: "Rule 138(10) 8-hour Part-B window, Section 129 200% penalty, and 180-day EWB restriction. E-way bills are simulated behind a swappable adapter.",
  },
  {
    id: "cafe", act: "month", title: "JanAI Café & owner PIN gate", day: { d: 30, dow: "Mon", mon: "Nov" },
    lines: [
      { text: "When Peenya's fiber line snaps, Vijaya visits a JanAI Café where an operator scans pending paperwork." },
      { text: "Before touching a single file, spoken consent plays in Kannada." },
      { voice: "lekha_kn", lang: "kn", text: "ನಿಮ್ಮ PIN ಇಲ್ಲದೆ ಏನೂ ಉಳಿಸುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದಿಲ್ಲ, ಫೈಲ್ ಮಾಡುವುದಿಲ್ಲ.", say: "ನಿಮ್ಮ ಪಿನ್ ಇಲ್ಲದೆ ಏನೂ ಉಳಿಸುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದಿಲ್ಲ, ಫೈಲ್ ಮಾಡುವುದಿಲ್ಲ.", gloss: "Nothing is saved, sent or filed without your PIN." },
      { text: "Every upload or approval waits for Vijaya's own 4-digit PIN and pings a receipt straight to her phone." },
    ],
    fine: "Every kiosk action logs operator, owner, and verified PIN timestamp; 5 wrong attempts trigger a 15-minute lockout.",
  },
  {
    id: "return", act: "month", title: "One-tap return & ₹2,57,825 protected", day: { d: 11, dow: "Fri", mon: "Dec" },
    gate: 1,
    lines: [
      { text: "By December 11, tested code adds up November across all 9 sales (₹8,31,200 taxable): ₹1,49,616 output tax, ₹52,524 safe credit, ₹97,092 payable — protecting ₹2,57,825 overall.",
        say: "By December eleventh, tested code adds up November across all nine sales, totaling eight lakh thirty-one thousand two hundred rupees taxable: one lakh forty-nine thousand six hundred sixteen rupees tax on sales, fifty-two thousand five hundred twenty-four rupees safe credit, and ninety-seven thousand ninety-two rupees payable, protecting two lakh fifty-seven thousand eight hundred twenty-five rupees overall." },
      { text: "Nothing files automatically. Approve Vijaya's return right here with Demo PIN 2468.",
        say: "Nothing files automatically. Approve Vijaya's return right here with Demo PIN two, four, six, eight." },
      { text: "Filed on our simulated portal, with a 1-click Compliance Pack (Tally XML, Excel registers, and GSTR-1 JSON) ready to share with her CA." },
    ],
    fine: "CGST s.49 & Rule 88A set-off. In production, official GSTN submission uses MFA + OTP/EVC/DSC; here government filing is clearly marked SIMULATED.",
  },
  {
    id: "idea", act: "how", title: "7 Lyzr agents & deterministic engine",
    form: "How it works, tech stack & what we fixed",
    lines: [
      { text: "Instead of month-end chasing, Lekha listens daily on Web, Telegram, voice notes, and forwarded email at hi@lekhaai.xyz.",
        say: "Instead of month-end chasing, Lekha listens daily on Web, Telegram, voice notes, and forwarded email at hi at lekhaai dot x y z." },
      { text: "Seven Lyzr agents handle intent, dual-pass image reading, email parsing, notice triage, and cited rules — while deterministic TypeScript computes every rupee, IMS state, and deadline." },
      { text: "Tested statutory rules cover GST, 2026 IMS actions, FSSAI Form D-1 & annual fees, TDS/TRACES, ESI/PF, licences, and MSME Section 43B(h) — flagging CA review when rules are uncertain.",
        say: "Tested statutory rules cover GST, twenty twenty-six I M S actions, F S S A I Form D one and annual fees, T D S, E S I, P F, licences, and MSME Section forty-three B h, flagging C A review when rules are uncertain." },
      { text: "Replacing wrapper prose agents with strict templates ended rupee misquoting, while dual-vision checks ask the owner whenever digits disagree." },
      { text: "Runs on Next.js 16, Postgres with pgvector, Sarvam voice, OpenRouter vision fallback, and QStash outbox retries." },
    ],
    fine: "Live eval scorecard published at /evals and /judges alongside the ASP-over-GSP production roadmap.",
  },
  {
    id: "talked", act: "build", title: "Real MSME owners we heard",
    form: "Did you talk to MSME owners while building?",
    draft: RESEARCH_IS_DRAFT,
    lines: [
      { text: "Field interviews with a campus canteen operator and hostel mess manager exposed why GST-only apps miss real small-business pain — starting with a ₹20,000 FSSAI penalty.",
        say: "Field interviews with a campus canteen operator and hostel mess manager exposed why GST-only apps miss real small-business pain, starting with a twenty thousand rupee F S S A I penalty." },
      ...TALKS.map((t) => ({ text: t.said })),
    ],
    fine: "Real field interviews clearly separated from simulated demo companies. Every lesson maps to live controls in the Owner Demo.",
  },
  {
    id: "business", act: "next", title: "Direct MSME pricing & Team wrapchiktech",
    form: "Pricing, unit economics & who built it",
    lines: [
      { text: "Lekha goes direct to MSME owners: Starter is ₹0 a month for up to 10 bills, calendar reminders, and plain-language compliance Q&A.",
        say: "Lekha goes direct to MSME owners: Starter is zero rupees a month for up to ten bills, calendar reminders, and plain-language compliance Q and A." },
      { text: "Lekha Pro is ₹400 a month — or ₹350 a month billed yearly at ₹4,200 — for strictly unlimited bills, Hindi/Kannada voice, hi@lekhaai.xyz forwarding, IMS tracking, and 1-click CA exports.",
        say: "Lekha Pro is four hundred rupees a month, or three hundred fifty rupees a month billed yearly at four thousand two hundred rupees, for strictly unlimited bills, voice notes, email forwarding, I M S tracking, and one-click C A exports." },
      { text: "Built by Team wrapchiktech: Arnav Singh, Chirag Lamba, Aarav Srivastava and Neerav Takkar." },
      { text: "Open Vijaya's machine shop or Annapoorna Canteen in the live demo, or inspect the technical breakdown on /judges." },
    ],
    fine: "Free: ₹0/mo (10 bills/mo) · Lekha Pro: ₹400/mo (or ₹350/mo billed yearly, unlimited bills). 1-click Compliance Pack exports directly for your own CA.",
  },
];

export const TEAM = ["Arnav Singh", "Chirag Lamba", "Aarav Srivastava", "Neerav Takkar"];

/** The words the voice actually says for a line. */
export const spoken = (l: Line) => l.say ?? l.text;
