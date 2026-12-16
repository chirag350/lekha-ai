/**
 * Story mode script: "A month at Vijaya Precision Works" + "For Judges".
 *
 * Every line here is both the text on screen and what the narrator says (`say` when the spoken form differs,
 * e.g. rupees in words). Scenes change on the same line index (src/components/story/Scenes.tsx).
 * Vijaya and her shop are made up; every rupee comes from the labelled demo business that `pnpm gauntlet`
 * seeds and checks (6/6). After editing a line, run `pnpm story:voice` to re-record only what changed.
 */
import { TALKS } from "./research";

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
export type Act = "before" | "month" | "build" | "judges" | "next";
export type Chapter = {
  id: string;
  act: Act;
  title: string;
  /** A day in the demo's calendar, shown as a diary date. */
  day?: { d: number; dow: string; mon: string };
  lines: Line[];
  /** Small print under the text: the law, the source, what's simulated. */
  fine?: string;
  /** Optional hyperlink appended to small print (used for /evals). */
  fineLink?: { prefix: string; label: string; href: string };
  /** The story waits after this line for the viewer's PIN. */
  gate?: number;
};

/** Sarvam Bulbul voices for each part (bulbul:v4-flash). Changing one re-records its lines. */
export const CAST: Record<Voice, { speaker: string; lang: "en-IN" | "kn-IN"; pace?: number }> = {
  narrator: { speaker: "shubh_en_audiobook", lang: "en-IN", pace: 1.06 },
  lekha: { speaker: "aparna_en_companion", lang: "en-IN", pace: 1.12 },
  vijaya: { speaker: "chaitra_kn_conversation", lang: "kn-IN", pace: 1.1 },
  lekha_kn: { speaker: "suchitra_kn_narration", lang: "kn-IN", pace: 1.1 },
};

export const ACTS: Record<Act, string> = {
  build: "What owners told us",
  before: "Before",
  month: "November",
  judges: "For Judges",
  next: "What's next",
};

export const DEMO_PIN = "2468";

export const CHAPTERS: Chapter[] = [
  {
    id: "talked", act: "build", title: "What we heard on the ground",
    lines: [
      { text: "Before writing code, we held informal discovery interviews with small food brands, a campus canteen, a hostel mess, workshop owners, and drivers." },
      ...TALKS.map((t) => ({ text: t.said })),
    ],
    fine: "Informal discovery interviews with business owners, canteen and mess managers, and staff.",
  },
  {
    id: "bag", act: "before", title: "Bills in a bag",
    lines: [
      { text: "To show how Lekha handles all of this in one month, meet Vijaya — she runs a machine shop in Peenya with twelve staff, two lathes, and a milling machine." },
      { text: "Her bills go into a plastic bag. Due dates are spread across emails and government websites." },
      { text: "A missed deadline can mean a fine. A supplier who files late can hold up her GST credit." },
      { text: "This month, Vijaya sends her bills and government emails to Lekha." },
    ],
    fine: "Vijaya’s shop is fictional. The ₹20,000 fine comes from an informal discovery interview with a pre-launch packaged food brand.",
  },
  {
    id: "send", act: "month", title: "The first bill", day: { d: 1, dow: "Sun", mon: "Nov" },
    lines: [
      { text: "She sends each bill as it arrives and forwards government emails to Lekha." },
      { text: "Lekha reads the ₹1,41,600 bill from Shakti Steel and finds a licence renewal date in a forwarded notice." },
      { voice: "lekha", text: "Shakti Steel Stockists, ₹1,41,600. Bill saved. I’ve added the 2 January renewal deadline to your calendar." },
      { text: "Vijaya can edit the bill or change a reminder in her browser." },
    ],
  },
  {
    id: "hosur", act: "month", title: "Missing supplier bill", day: { d: 6, dow: "Fri", mon: "Nov" },
    lines: [
      { text: "Castings arrive from Hosur with ₹54,000 of GST, plus a ₹3,825 GST bill for the staff Diwali lunch.",
        say: "Castings arrive from Hosur with fifty-four thousand rupees of GST, plus three thousand, eight hundred and twenty-five rupees of tax on the staff Diwali lunch." },
      { text: "The Hosur bill is missing from her GST records. The staff lunch doesn’t qualify for tax credit." },
      { text: "Lekha sets both amounts aside and drafts a reminder for Hosur." },
      { text: "Vijaya checks the reminder and sends it from her phone." },
    ],
    fine: "GST rules: Section 16(2)(aa), Rule 36(4) and Section 17(5)(b)(i).",
  },
  {
    id: "faded", act: "month", title: "A faded receipt", day: { d: 15, dow: "Sun", mon: "Nov" },
    lines: [
      { text: "A receipt from Sri Ganesh Hardware is so faded that the bill number is hard to read." },
      { text: "Lekha checks it twice and asks Vijaya for the number." },
      { voice: "lekha", text: "I can’t read the bill number. Can you type it or send a voice note?" },
      { voice: "vijaya", lang: "kn", text: "ಬಿಲ್ ನಂಬರ್ SG 4471 ಅಂತ ಇದೆ.", say: "ಬಿಲ್ ನಂಬರ್ ಎಸ್ ಜಿ ನಾಲ್ಕು ನಾಲ್ಕು ಏಳು ಒಂದು ಅಂತ ಇದೆ.", gloss: "It says bill number SG 4471." },
      { text: "Vijaya replies in Kannada. Lekha fills in the number for her to check." },
    ],
  },
  {
    id: "notice", act: "month", title: "A GST notice and a tax email", day: { d: 23, dow: "Mon", mon: "Nov" },
    lines: [
      { text: "A GST notice asks Vijaya to explain ₹30,800 in tax credit within seven days. She also gets a separate email about a TDS payment." },
      { text: "Her bills explain ₹20,000 of the difference. That leaves ₹10,800 to pay in this example." },
      { text: "Lekha drafts a reply and adds the TDS deadline to her calendar. Vijaya can share the draft with her accountant." },
    ],
    fine: "GST rules: Rules 88D and 59(6).",
  },
  {
    id: "trucks", act: "month", title: "An e-way bill is about to expire", day: { d: 26, dow: "Thu", mon: "Nov" },
    lines: [
      { text: "The e-way bill for a ₹5,00,000 shipment to Pune expires tonight. In this example, the fine could be ₹1,80,000." },
      { text: "Lekha warns Vijaya in time to extend it." },
      { text: "The second truck has a 190-day-old delivery note. Vijaya holds the shipment because the note is too old to use." },
      { text: "Vijaya can check both shipments before the trucks leave." },
    ],
    fine: "The e-way bills in this story are simulated.",
  },
  {
    id: "cafe", act: "month", title: "Help at JanAI Café", day: { d: 30, dow: "Mon", mon: "Nov" },
    lines: [
      { text: "For owners who prefer in-person help, Vijaya visits a local JanAI Café kiosk where a trained helper scans her bills." },
      { text: "She hears what the café helper can do in Kannada before she agrees." },
      { voice: "lekha_kn", lang: "kn", text: "ನಿಮ್ಮ PIN ಇಲ್ಲದೆ ಏನೂ ಉಳಿಸುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದಿಲ್ಲ, ಫೈಲ್ ಮಾಡುವುದಿಲ್ಲ.", say: "ನಿಮ್ಮ ಪಿನ್ ಇಲ್ಲದೆ ಏನೂ ಉಳಿಸುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದಿಲ್ಲ, ಫೈಲ್ ಮಾಡುವುದಿಲ್ಲ.", gloss: "Nothing is saved, sent or filed without your PIN." },
      { text: "Vijaya enters her PIN to approve each upload. She gets a receipt on her phone." },
    ],
  },
  {
    id: "return", act: "month", title: "Vijaya reviews her GST return", day: { d: 11, dow: "Fri", mon: "Dec" },
    gate: 1,
    lines: [
      { text: "Vijaya checks her November return. After using ₹52,524 in tax credit, she has ₹97,092 to pay, with ₹54,000 waiting on Hosur Castings." },
      { text: "Try approving the sample return with demo PIN 2468." },
      { text: "The demo shows the return as filed. Vijaya can download the records for her accountant." },
    ],
    fine: "This is a practice filing. Nothing is sent to the government.",
  },
  {
    id: "architecture", act: "judges", title: "How Lekha is built",
    lines: [
      { text: "Lekha separates language and document reading from tax math. Seven Lyzr agents handle routing, OCR, cross-checking, rule search, notices, and forwarded mail—with zero data stored by the model and uploaded images deleted right after reading." },
      { text: "Every rupee, GST rate, bill decision, e-way check, and 34 statutory obligations run in tested TypeScript code, never in a prompt." },
      { text: "Pre-LLM filters drop unmatched senders, OTPs, and bulk marketing before AI runs, while Gemini or an OpenAI-compatible LLM stays ready as a direct fallback." },
    ],
    fine: "7 Lyzr agents (Router, Reader, Verifier, Intake, Compliance Rules, Notice Triage, Compliance Inbox) · Deterministic GST & compliance engine.",
  },
  {
    id: "evals", act: "judges", title: "Measured eval results",
    lines: [
      { text: "We evaluate Lekha across fifty sample bills, twelve real shop bills, thirty GST questions, sixteen non-GST compliance rules, and ten notice reconciliations." },
      { text: "On the recorded run, bill reading reached ninety-nine point five percent field accuracy with a median time of four point one seconds, catching all eight faded bills without guessing." },
      { text: "All thirty rule questions were cited or refused when unsupported, and all ten notice drafts invented zero numbers." },
    ],
    fineLink: { prefix: "Explore the ", label: "full evaluation scorecard", href: "/evals" },
  },
  {
    id: "pricing", act: "judges", title: "Pricing and unit economics",
    lines: [
      { text: "Lekha sells directly to Indian small businesses rather than charging referral commissions. Free covers up to ten bills a month with deadline calendars and cited Q and A." },
      { text: "Lekha Pro is ₹400 a month, or ₹350 a month billed yearly, for unlimited bills, three-language voice, email forwarding, credit and e-way tracking, and clean accountant exports." },
      { text: "At roughly fifty bills a month, modeled core AI, voice, and storage costs run ₹50 per shop—about an eighty-five percent core margin—plus ₹25 for payment gateway, WhatsApp API, and support (~₹75 loaded, ~78% loaded margin), versus ₹1,500 to ₹3,000 per manual return." },
    ],
    fine: "Direct MSME pricing (₹0 CA commissions). Per-shop COGS (~₹50 core / ~₹75 loaded) is modeled at 50 bills/mo; payments are simulated in this demo.",
  },
  {
    id: "business", act: "next", title: "Try a demo business",
    lines: [{ text: "Open Vijaya’s machine shop or Annapoorna Canteen to try Lekha with sample bills." }],
  },
];

/** The words the voice actually says for a line. */
export const spoken = (l: Line) => l.say ?? l.text;
