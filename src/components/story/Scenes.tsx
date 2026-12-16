"use client";
import { ArrowRight, Camera, CheckCircle2, Cpu, Lock, Mic, ShieldCheck, Store, Truck, Volume2 } from "lucide-react";
import { Chip, SimBadge, TelegramIcon } from "@/components/brand";
import { TALKS } from "@/story/research";
import { DEMO_PIN } from "@/story/script";
import { FromLekha, FromOwner, Law, Lit, Paper, PinPad, Plate, PRow, Replies, Rv, Thread, inr } from "./parts";

export type StoryEvalSummary = {
  runDate: string;
  passedSuites: number;
  totalSuites: number;
  fieldAccuracy: string;
  readP50: string;
  readP95: string;
  fadedCatch: string;
  rulesCorrect: string;
  trapRefusal: string;
  noticesMath: string;
  noticesDrafts: string;
  gauntlet: string;
};

export type SceneProps = {
  /** Index of the line being spoken; Infinity shows the finished scene. */
  step: number;
  /** The voice is playing right now (for the voice-note and Listen animations). */
  speaking: boolean;
  gate: { waiting: boolean; done: boolean; submit: () => void };
  links: { telegram: string | null };
  evals?: StoryEvalSummary | null;
};

/** The sheet every scene is drawn on (scaled to the stage by <Fit>). */
export const SHEET = { w: 520, h: 560 };

const ME = { name: "Vijaya Precision Works", place: "Peenya Industrial Area, Bengaluru", gstin: "29AAKFV5512R1ZB" };

/* ---------------------------------------------------------------- 1. The bag */
const BAG = [
  ["Shakti Steel", "SSS/2211", 141600], ["Navya Pumps", "VPW/201", 171100], ["Peenya Tools", "PTI/889", 43070], ["Hosur Castings", "HC/26/412", 354000, 1],
  ["Deccan Agro", "VPW/202", 44840], ["Annapoorna Caterers", "AC/1187", 25075, 2], ["Malnad Motors", "VPW/203", 37760], ["Kaveri Lubricants", "KL/3302", 17464],
  ["Sri Ganesh Hardware", "SG/44··", 11328, 3], ["Cash sale", "VPW/204", 10030], ["Sai Packaging", "SP/774", 13216], ["Navya Pumps", "VPW/205", 48380],
  ["Shakti Steel", "SSS/2290", 99120], ["Deccan Agro", "VPW/206", 45430], ["Peenya Tools", "PTI/931", 22302], ["Cash sale", "VPW/207", 7316],
  ["Sai Packaging", "SP/802", 7552], ["Malnad Motors", "VPW/208", 25960], ["Hosur Heat Treaters", "DC/014", 120000, 5], ["Sunrise Auto", "VPW/209", 590000, 4],
] as const;

function Bag({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col gap-4 text-band-ink">
      <Rv on={step >= 0} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] px-4 py-3 ring-1 ring-white/10">
        <span className="grid size-10 place-items-center rounded-xl bg-mark text-ink"><Store className="size-5" strokeWidth={1.75} /></span>
        <div className="min-w-0">
          <div className="font-semibold">{ME.name}</div>
          <div className="text-[0.82rem] text-band-ink/60">{ME.place} · <span className="font-mono">{ME.gstin}</span></div>
        </div>
        <Rv on={step >= 1} className="ml-auto text-right text-[0.78rem] leading-tight text-band-ink/60">12 staff · ESI applies<br />2 lathes · 1 mill</Rv>
      </Rv>
      <div className="grid grid-cols-5 gap-2">
        {BAG.map(([who, no, amt, n], i) => (
          <Rv key={i} on={step >= 1} d={i * 25}>
            <div className={`relative h-[64px] rounded-[4px] bg-[#fffef9] px-2 py-1.5 text-[#1d1f1c] transition-[box-shadow,opacity] duration-500 ${
              n && step >= 3 ? "shadow-[0_0_0_2.5px_var(--mark)]" : ""} ${!n && step >= 3 ? "opacity-45" : ""}`}>
              <div className="truncate text-[0.68rem] font-semibold leading-tight">{who}</div>
              <div className="font-mono truncate text-[0.6rem] text-[#1d1f1c]/55">{no}</div>
              <div className="font-mono mt-1 text-[0.66rem] tabular-nums">{inr(amt)}</div>
              {n && step >= 3 && <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-mark text-[0.68rem] font-bold text-ink">{n}</span>}
            </div>
          </Rv>
        ))}
      </div>
      <Rv on={step >= 3} d={200} className="flex items-center gap-3 rounded-[6px] border border-dashed border-mark/70 px-3 py-2 text-[0.82rem]">
        <span className="grid size-5 place-items-center rounded-full bg-mark text-[0.68rem] font-bold text-ink">6</span>
        <span><span className="font-semibold">Government notices and due dates</span> <span className="text-band-ink/65">· scattered across emails and websites</span></span>
      </Rv>
      <Rv on={step >= 0} className="mt-auto grid grid-cols-3 gap-3 border-t border-white/12 pt-4">
        {[["₹20,000", "Fine paid by a food brand"], ["₹100/day", "Example daily late fee"], ["₹54,000", "GST credit on hold"]].map(([v, k], i) => (
          <Rv key={v} on={step >= 2} d={i * 120}>
            <div className="amount text-[1.55rem] text-mark">{v}</div>
            <div className="mt-1 text-[0.78rem] leading-snug text-band-ink/65">{k}</div>
          </Rv>
        ))}
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 2. Send */
function Send({ step }: SceneProps) {
  const lit = step >= 1;
  return (
    <div className="absolute inset-0">
      <Paper className="absolute left-0 top-16 w-[236px] -rotate-2 text-[0.62rem]">
        <div className="flex justify-between gap-2 border-b border-[#1d1f1c]/15 pb-2">
          <div>
            <Lit on={lit} className="text-[0.86rem] font-bold">Shakti Steel Stockists</Lit>
            <div className="text-[#1d1f1c]/55">Yeshwanthpur, Bengaluru</div>
            <div>GSTIN <Lit on={lit} d={150} className="font-mono">29AABFS4410K1Z6</Lit></div>
          </div>
          <div className="text-right">
            <div className="text-[0.56rem] font-bold tracking-[0.1em]">TAX INVOICE</div>
            <div>No. <Lit on={lit} d={300} className="font-mono">SSS/2211</Lit></div>
            <div><Lit on={lit} d={450} className="font-mono">01-11-2026</Lit></div>
          </div>
        </div>
        <div className="mt-2 text-[#1d1f1c]/55">Bill to: <span className="text-[#1d1f1c]">{ME.name}</span></div>
        <div className="mt-2 flex justify-between border-y border-[#1d1f1c]/15 py-1.5"><span>EN8 round bars 40 mm · HSN 7214</span><span className="font-mono">1,20,000.00</span></div>
        <div className="ml-auto mt-2 w-[70%] space-y-0.5">
          <PRow k="CGST 9%" v={<Lit on={lit} d={600}>10,800.00</Lit>} />
          <PRow k="SGST 9%" v={<Lit on={lit} d={650}>10,800.00</Lit>} />
          <PRow k="Total" v={<Lit on={lit} d={800}>1,41,600.00</Lit>} strong className="border-t border-[#1d1f1c]/15 pt-1" />
        </div>
      </Paper>
      <Thread note="Telegram · web · inbox" className="absolute right-0 top-0 w-[272px]">
        <Rv on={step >= 0}><FromOwner className="flex items-center gap-2"><Camera className="size-4 text-mark" strokeWidth={1.75} />Bill and email sent</FromOwner></Rv>
        <Rv on={step >= 1}>
          <FromLekha>
            <div className="font-semibold">Shakti Steel · ₹1,41,600</div>
            <div className="mt-1 text-[0.8rem] text-ink-2">Pollution permit renewal due 2 January.</div>
            <Replies items={["Yes, save", "Pause / edit"]} picked={step >= 3 ? 0 : undefined} />
          </FromLekha>
        </Rv>
        <Rv on={step >= 3}><FromOwner>Yes, save</FromOwner></Rv>
        <Rv on={step >= 3} d={350}>
          <FromLekha>Bill saved. Reminder set.<div className="mt-1.5 flex flex-wrap gap-1.5"><Chip tone="safe">₹21,600 credit safe</Chip><Chip tone="ink">Renewal reminder set</Chip></div></FromLekha>
        </Rv>
      </Thread>
    </div>
  );
}

/* ---------------------------------------------------------------- 3. Hosur */
function Hosur({ step }: SceneProps) {
  return (
    <div className="absolute inset-0">
      <Paper className="absolute left-0 top-0 w-[250px] -rotate-1 text-[0.64rem]">
        <div className="border-b border-[#1d1f1c]/15 pb-2">
          <div className="flex justify-between"><span className="text-[0.84rem] font-bold">Hosur Castings</span><span className="text-[0.54rem] font-bold tracking-[0.1em]">TAX INVOICE</span></div>
          <div className="text-[#1d1f1c]/55">SIPCOT, Hosur, Tamil Nadu</div>
          <div className="font-mono">33AACFH2290N1ZB · HC/26/412</div>
        </div>
        <div className="mt-2 flex justify-between border-b border-[#1d1f1c]/15 pb-1.5"><span>Grey iron castings · 7325</span><span className="font-mono">3,00,000.00</span></div>
        <div className="ml-auto mt-2 w-[72%] space-y-0.5">
          <PRow k="IGST 18%" v={<Lit on={step >= 0}>54,000.00</Lit>} />
          <PRow k="Total" v="3,54,000.00" strong className="border-t border-[#1d1f1c]/15 pt-1" />
        </div>
      </Paper>
      <Rv on={step >= 1} className="absolute left-0 top-[200px] w-[230px] rounded-2xl bg-card p-4 text-[0.84rem] shadow-[var(--shadow)] ring-1 ring-line">
        <div className="font-semibold">Diwali staff lunch</div>
        <div className="mt-1.5 flex items-center justify-between gap-2"><span className="text-ink-2">Annapoorna</span><span className="amount text-[1.05rem] text-risk">₹3,825</span></div>
        <div className="mt-2"><Chip tone="ink">No tax credit</Chip></div>
      </Rv>
      <Thread title="Credit Guard" note="Lekha" className="absolute right-0 top-[44px] w-[280px]">
        <Rv on={step >= 1}>
          <div className="flex items-center justify-between gap-2 rounded-xl bg-ground px-3 py-2">
            <div className="min-w-0"><div className="truncate text-[0.86rem] font-medium">Hosur Castings</div><div className="font-mono text-[0.72rem] text-ink-3">GSTR-2B · November</div></div>
            <Chip tone="risk">Not filed</Chip>
          </div>
        </Rv>
        <Rv on={step >= 2}>
          <div className="px-1"><div className="text-[0.8rem] text-ink-2">Credit at risk</div><div className="amount text-[2rem] text-risk">₹54,000</div></div>
        </Rv>
        <Rv on={step >= 2} d={200}>
          <FromLekha className="max-w-full">
            <div className="text-[0.78rem] text-ink-3">Reminder for Hosur Castings</div>
            <p className="mt-1 text-[0.8rem] leading-snug">Hello, could you file invoice HC/26/412? It’s missing from our GSTR-2B. Thank you.</p>
            <Replies items={["Approve & send", "Edit"]} picked={step >= 3 ? 0 : undefined} />
          </FromLekha>
        </Rv>
        <Rv on={step >= 3}><div className="flex justify-end"><Chip tone="safe">Sent from Vijaya&apos;s phone</Chip></div></Rv>
      </Thread>
    </div>
  );
}

/* ---------------------------------------------------------------- 4. Faded */
function Faded({ step, speaking }: SceneProps) {
  const filled = step >= 4;
  return (
    <div className="absolute inset-0">
      <div className="thermal absolute left-2 top-4 w-[205px] -rotate-1 rounded-[3px] px-4 py-4 text-[0.64rem] leading-[1.55] shadow-[0_24px_48px_-20px_rgb(17_21_18/0.4)]">
        <div className="text-center font-bold">SRI GANESH HARDWARE</div>
        <div className="text-center">Peenya 2nd Stage, Blr</div>
        <div className="text-center">GSTIN 29AAQFG5521P1ZN</div>
        <div className="my-1.5 border-t border-dashed border-current" />
        <div className="flex justify-between"><span>Bill No:</span>
          {filled ? <Lit on className="font-semibold text-ink">SG/4471</Lit> : <span className="gone">SG/4471</span>}</div>
        <div className="flex justify-between"><span>Date:</span><span>15/11/26</span></div>
        <div className="my-1.5 border-t border-dashed border-current" />
        <div>Emery rolls, gloves, files</div>
        <div className="flex justify-between"><span>HSN 6805</span><span>9,600.00</span></div>
        <div className="flex justify-between"><span>CGST 9%</span><span className="gone">864.00</span></div>
        <div className="flex justify-between"><span>SGST 9%</span><span>864.00</span></div>
        <div className="my-1.5 border-t border-dashed border-current" />
        <div className="flex justify-between font-bold"><span>TOTAL</span><span>11,328.00</span></div>
        <div className="mt-2 text-center opacity-60">thank you · visit again</div>
      </div>
      <Rv on={step >= 1} className="absolute left-0 top-[350px] w-[220px] rounded-2xl bg-card p-3.5 text-[0.82rem] shadow-[var(--shadow)] ring-1 ring-line">
        <div className="font-semibold">Two readings</div>
        <div className="mt-2 flex items-center justify-between gap-2"><span className="text-ink-2">Bill number</span><Chip tone="amber">can&apos;t read</Chip></div>
        <div className="mt-1.5 flex items-center justify-between gap-2"><span className="text-ink-2">CGST</span><Chip tone="amber">don&apos;t agree</Chip></div>
      </Rv>
      <Thread note="Telegram · web" className="absolute right-0 top-0 w-[280px]">
        <Rv on={step >= 2}>
          <FromLekha>I can’t read the bill number. Can you type it or send a voice note?<Replies items={["Edit", "Voice note"]} picked={step >= 3 ? 1 : undefined} /></FromLekha>
        </Rv>
        <Rv on={step >= 3}>
          <FromOwner className="flex items-center gap-2.5">
            <Mic className="size-4 shrink-0 text-mark" />
            <span className={`speak flex h-5 items-center gap-[3px] ${speaking && step === 3 ? "" : "idle"}`} aria-hidden="true">
              {[0.5, 0.9, 0.6, 1, 0.7, 0.4, 0.8, 0.55, 0.9, 0.5, 0.7, 0.35].map((h, i) => (
                <span key={i} className="w-[3px] rounded-full bg-band-ink/80" style={{ height: `${h * 100}%`, "--i": i } as React.CSSProperties} />
              ))}
            </span>
            <span className="text-[0.78rem] tabular-nums text-band-ink/70">0:04</span>
          </FromOwner>
        </Rv>
        <Rv on={step >= 3} d={300}>
          <div className="ml-auto max-w-[88%] text-right text-[0.8rem]">
            <div lang="kn" className="text-ink-2">ಬಿಲ್ ನಂಬರ್ SG 4471 ಅಂತ ಇದೆ.</div>
            <div className="text-ink-3">“It says bill number SG 4471.”</div>
          </div>
        </Rv>
        <Rv on={step >= 4}>
          <FromLekha>Got it: <span className="font-mono font-semibold">SG/4471</span>. Please check the tax: CGST ₹864, SGST ₹864.<Replies items={["Correct", "Edit fields"]} /></FromLekha>
        </Rv>
      </Thread>
    </div>
  );
}

/* ---------------------------------------------------------------- 6. Notice */
function Notice({ step }: SceneProps) {
  const rows = [
    { on: step >= 1, why: "Reverse charge", who: "Hubli Roadways", no: "HR/6610", amt: 2000, tone: "safe" as const, chip: "Explained" },
    { on: step >= 1, why: "Filed a month late", who: "Shakti Steel", no: "SSS/2198", amt: 18000, tone: "safe" as const, chip: "Explained", d: 200 },
    { on: step >= 2, why: "Not in GSTR-2B", who: "Mysore Fasteners", no: "MF/1430", amt: 10800, tone: "risk" as const, chip: "Pay via DRC-03" },
  ];
  return (
    <div className="absolute inset-0 flex flex-col gap-3">
      <div className="overflow-hidden rounded-[10px] bg-card shadow-[var(--shadow)] ring-1 ring-line">
        <div className="flex items-center justify-between gap-2 bg-band px-4 py-2.5 text-band-ink">
          <span className="font-semibold">Form GST DRC-01C · TRACES Mail</span><span className="font-mono text-[0.72rem] text-band-ink/60">ZD290000071234X</span>
        </div>
        <div className="flex items-end justify-between gap-4 px-4 py-3">
          <div>
            <div className="text-[0.8rem] text-ink-2">GST credit difference · September 2026</div>
            <div className="amount mt-1 text-[2.3rem]">₹30,800</div>
          </div>
          <Rv on={step >= 0} className="text-right">
            <div className="amount text-[2rem] text-risk">7</div>
            <div className="text-[0.75rem] text-ink-3">days to reply</div>
          </Rv>
        </div>
        <Rv on={step >= 0} className="border-t border-line bg-risk-soft/60 px-4 py-2 text-[0.8rem] text-risk">Next GSTR-1 blocked until she replies · <span className="font-mono">Rule 59(6)</span></Rv>
      </div>
      <Thread title="Notice and email" note="Lekha · September">
        {rows.map((r) => (
          <Rv key={r.no} on={r.on} d={r.d}>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-ground px-3 py-2">
              <div className="min-w-0">
                <div className="text-[0.86rem] font-medium">{r.why}</div>
                <div className="truncate text-[0.74rem] text-ink-3">{r.who} · <span className="font-mono">{r.no}</span></div>
              </div>
              <div className="flex shrink-0 items-center gap-2"><span className="amount text-[1.1rem]">{inr(r.amt)}</span><Chip tone={r.tone}>{r.chip}</Chip></div>
            </div>
          </Rv>
        ))}
        <Rv on={step >= 2} d={300}>
          <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 ring-1 ring-line">
            <div><div className="text-[0.86rem] font-semibold">Reply drafted and TDS deadline added</div><div className="text-[0.74rem] text-ink-3">The bills explain ₹20,000</div></div>
            <Chip tone="amber">Ready to review</Chip>
          </div>
        </Rv>
      </Thread>
    </div>
  );
}

/* ---------------------------------------------------------------- 7. Trucks */
const ROAD = "M 470 118 C 415 126, 380 92, 320 98 S 230 70, 190 76 S 110 40, 62 34";
function Trucks({ step }: SceneProps) {
  const p = step >= 1 ? 0.74 : step >= 0 ? 0.3 : 0;
  return (
    <div className="absolute inset-0 flex flex-col gap-3">
      <div className="relative h-[170px] rounded-2xl bg-card ring-1 ring-line">
        <svg viewBox="0 0 520 170" className="absolute inset-0 size-full" aria-hidden="true">
          <path d={ROAD} fill="none" stroke="var(--line-strong)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
          <path d={ROAD} pathLength={1} fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" className="route" style={{ "--p": p } as React.CSSProperties} />
          <circle cx="470" cy="118" r="6" fill="var(--ink)" /><circle cx="62" cy="34" r="6" fill="var(--card)" stroke="var(--ink)" strokeWidth="2.5" />
        </svg>
        <div className="truck absolute left-0 top-0 -ml-4 -mt-4 grid size-8 place-items-center rounded-full bg-mark shadow-[var(--shadow-sm)]" style={{ "--path": `path("${ROAD}")`, "--p": p } as React.CSSProperties}>
          <Truck className="size-4 text-ink" strokeWidth={2} />
        </div>
        <span className="absolute bottom-3 right-4 text-[0.78rem] font-medium">Peenya, Bengaluru</span>
        <span className="absolute left-4 top-11 text-[0.78rem] font-medium">Pune</span>
        <span className="font-mono absolute left-[50%] top-[64%] text-[0.72rem] text-ink-3">860 km</span>
      </div>
      <div className="overflow-hidden rounded-2xl bg-card shadow-[var(--shadow)] ring-1 ring-line">
        <div className="flex items-center justify-between gap-2 border-b border-line bg-ground px-4 py-2"><span className="text-[0.86rem] font-semibold">E-way bill</span><SimBadge /></div>
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div>
            <Plate no="KA 51 AC 7788" />
            <div className="mt-1.5 text-[0.76rem] text-ink-3">Sunrise Auto Components, Pune · <span className="font-mono">VPW/26-27/209</span></div>
          </div>
          <div className="text-right"><div className="amount text-[1.25rem]">₹5,90,000</div><div className="text-[0.76rem] text-ink-3">GST ₹90,000</div></div>
        </div>
        <Rv on={step >= 0} className={`flex items-center justify-between gap-2 border-t border-line px-4 py-2 text-[0.84rem] transition-colors duration-500 ${step >= 1 ? "bg-safe-soft" : "bg-amber-soft"}`}>
          <span>{step >= 1 ? "Extended before it ran out" : "Permit ends tonight, 11:59 pm"}</span>
          {step >= 1 ? <Chip tone="safe">Extended</Chip> : <Chip tone="amber">8-hour window</Chip>}
        </Rv>
        <Rv on={step >= 0} className="flex items-center justify-between gap-2 border-t border-line px-4 py-2 text-[0.84rem]">
          <span className="text-ink-2">Possible fine after expiry <Law className="ml-1">s.129</Law></span><span className={`amount text-[1.15rem] ${step >= 1 ? "text-ink-3 line-through decoration-2" : "text-risk"}`}>₹1,80,000</span>
        </Rv>
      </div>
      <Rv on={step >= 2} className="rounded-2xl bg-card px-4 py-3 shadow-[var(--shadow-sm)] ring-1 ring-line">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0"><div className="text-[0.86rem] font-semibold">Delivery challan <span className="font-mono font-normal">VPW/DC/014</span></div><div className="text-[0.76rem] text-ink-3">Gear blanks to Hosur Heat Treaters · dated 190 days ago</div></div>
          <Chip tone="risk">No e-way bill</Chip>
        </div>
        <div className="mt-1.5 text-[0.76rem] text-ink-2">This document is too old to use for an e-way bill.</div>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 8. JanAI Café */
const CONSENT_KN = [
  "ಲೇಖಾ.ai ಇಲ್ಲಿ ಕೊಟ್ಟ ಬಿಲ್‌ಗಳನ್ನು ನಿಮ್ಮ GST ಕೆಲಸಕ್ಕೆ ಮಾತ್ರ ಓದುತ್ತದೆ.",
  "ಕೆಫೆಯವರು ನಿಮ್ಮ ಬಿಲ್‌ಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಪರಿಶೀಲಿಸಬಹುದು.",
  "ನಿಮ್ಮ PIN ಇಲ್ಲದೆ ಏನೂ ಉಳಿಸುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದಿಲ್ಲ, ಫೈಲ್ ಮಾಡುವುದಿಲ್ಲ.",
  "ಪ್ರತಿ ಬಾರಿ ನಿಮ್ಮ ಫೋನ್‌ಗೆ ಸಂದೇಶ ಬರುತ್ತದೆ.",
];
function Cafe({ step, speaking }: SceneProps) {
  return (
    <div className="absolute inset-0">
      <Rv on={step >= 0} className="inline-flex items-center gap-2 rounded-full bg-amber-soft px-3 py-1.5 text-[0.8rem] font-medium text-ink">
        <Store className="size-4 text-amber" strokeWidth={2} />Assisted kiosk · CSC / typing shop
      </Rv>
      <Rv on={step >= 1} className="absolute left-0 top-12 w-[320px] overflow-hidden rounded-[18px] bg-card shadow-[var(--shadow)] ring-1 ring-line">
        <div className="flex items-center justify-between bg-band px-4 py-2.5 text-band-ink"><span className="font-semibold">JanAI Café, Peenya</span><span className="text-[0.74rem] text-band-ink/60">Operator</span></div>
        <div className="p-4">
          <div className="flex items-center justify-between gap-2"><span className="text-[0.86rem] font-semibold">Consent · ಕನ್ನಡ</span>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.78rem] font-medium ${step >= 2 ? "bg-band text-band-ink" : "ring-1 ring-line-strong"}`}>
              <Volume2 className="size-3.5" />Listen
              <span className={`speak ml-0.5 flex h-3 items-center gap-[2px] ${speaking && step === 3 ? "" : "idle"}`} aria-hidden="true">
                {[0.6, 1, 0.7, 0.9].map((h, i) => <span key={i} className="w-[2px] rounded-full bg-mark" style={{ height: `${h * 100}%`, "--i": i } as React.CSSProperties} />)}
              </span>
            </span>
          </div>
          <ul lang="kn" className="mt-2.5 space-y-1 text-[0.78rem] leading-snug text-ink-2">
            {CONSENT_KN.map((l, i) => <li key={i}>{i === 2 ? <Lit on={step >= 2} className="text-ink">{l}</Lit> : l}</li>)}
          </ul>
          <Rv on={step >= 3} className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
            <span className="text-[0.82rem]">Owner&apos;s PIN</span>
            <span className="flex gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className="size-3 rounded-full bg-safe" />)}</span>
            <Chip tone="safe">Bill saved</Chip>
          </Rv>
        </div>
      </Rv>
      <Rv on={step >= 3} d={350} className="absolute bottom-4 right-0 w-[262px]">
        <Thread note="Vijaya's phone">
          <FromLekha className="max-w-full">
            <div className="font-semibold">JanAI Café receipt</div>
            <div className="mt-1 text-[0.82rem]">JanAI Café, Peenya: a bill was saved. You approved with your PIN · 4:12 pm</div>
            <div className="mt-1.5 text-[0.78rem] text-ink-3">If this wasn&apos;t you, reply help and don&apos;t share your PIN.</div>
          </FromLekha>
        </Thread>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 9. The return */
function Return({ step, gate }: SceneProps) {
  const rows = [
    { k: "Tax on her sales", sub: "9 sale bills · ₹8,31,200 taxable", v: 149616, on: step >= 0 },
    { k: "Credit she can use", sub: "7 eligible bills", v: 52524, on: step >= 0, d: 120 },
    { k: "Waiting on supplier", sub: "HC/26/412 · Hosur Castings not filed", v: 54000, on: step >= 0, tone: "text-risk" },
  ];
  const filed = gate.done;
  return (
    <div className="absolute inset-0 flex items-start gap-3">
      <div className="w-[318px] overflow-hidden rounded-[16px] bg-card shadow-[var(--shadow)] ring-1 ring-line">
        <div className="flex items-center justify-between bg-band px-4 py-2.5 text-band-ink"><span className="font-semibold">GSTR-3B · November 2026</span>
          <span className={`rounded-full px-2 py-0.5 text-[0.72rem] font-medium ${filed ? "bg-safe text-white" : "bg-white/12"}`}>{filed ? "Filed" : "Draft"}</span></div>
        <div className="divide-y divide-line">
          {rows.map((r) => (
            <Rv key={r.k} on={r.on} d={r.d}>
              <div className="flex items-baseline justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0"><div className="text-[0.88rem] font-medium">{r.k}</div><div className="font-mono truncate text-[0.68rem] text-ink-3">{r.sub}</div></div>
                <span className={`amount text-[1.2rem] ${r.tone ?? ""}`}>{inr(r.v)}</span>
              </div>
            </Rv>
          ))}
        </div>
        <Rv on={step >= 0} d={250}>
          <div className="flex items-baseline justify-between gap-3 bg-mark px-4 py-3">
            <span className="font-semibold">To pay in cash</span><span className="amount text-[1.75rem]">₹97,092</span>
          </div>
        </Rv>
        <div className="space-y-0.5 px-4 py-2 text-[0.7rem] text-ink-3">
          <div>Excluded: SG/4471 ₹1,728 (review) · AC/1187 ₹3,825 (s.17(5))</div>
          <div>GSTR-1 due 11 Dec · GSTR-3B due 20 Dec</div>
        </div>
      </div>
      <Rv on={step >= 1 || filed} className="w-[190px]">
        <div className={`rounded-[16px] bg-card p-3 shadow-[var(--shadow)] ring-1 ring-line ${gate.waiting && !filed ? "nudge" : ""}`}>
          <div className="flex items-center gap-1.5 text-[0.86rem] font-semibold"><Lock className="size-3.5" />{filed ? "Approved" : "Approve and file"}</div>
          <div className="mt-0.5 text-[0.72rem] text-ink-3">{filed ? "With the owner's PIN" : gate.waiting ? `Your turn. Type ${DEMO_PIN}.` : "Owner's PIN"}</div>
          <PinPad active={!filed} done={filed} pin={DEMO_PIN} onDone={gate.submit} />
        </div>
        <Rv on={filed} className="mt-3 space-y-2">
          <Chip tone="safe">Filed in demo</Chip>
          <SimBadge className="!whitespace-normal !text-[0.6rem]" />
        </Rv>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 1. Real MSME owners we heard */
function Talked({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col gap-2.5 overflow-y-auto pr-1">
      {TALKS.map((t, i) => (
        <Rv key={t.who} on={step >= i}>
          <div className={`rounded-2xl bg-card p-3.5 ring-1 transition-shadow duration-500 ${step === i + 1 ? "shadow-[0_0_0_2.5px_var(--mark)] ring-transparent" : "ring-line"}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[0.9rem] font-semibold">{t.who}</span>
              {i === 0 && <Chip tone="risk">₹20,000 FSSAI fine</Chip>}
            </div>
            <p className="mt-1 text-[0.8rem] leading-snug text-ink-2">{t.said}</p>
            <div className="mt-1.5 flex items-start gap-1.5 text-[0.78rem]"><ArrowRight className="mt-0.5 size-3.5 shrink-0 text-safe" strokeWidth={2} /><span className="font-medium">{t.changed}</span></div>
          </div>
        </Rv>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- 10. Architecture (For Judges) */
const AGENTS = [
  ["Router", "Intent + EN/HI/KN detection"],
  ["Reader", "Photo OCR (never guesses)"],
  ["Verifier", "Independent cross-check"],
  ["Intake", "Voice/text sale → invoice"],
  ["Compliance Rules", "49 dated rules · cited or not sure"],
  ["Notice Triage", "Part B / ASMT-11 draft prose"],
  ["Compliance Inbox", "Forwarded mail & vendor PDFs"],
] as const;

const ENGINE = [
  ["billcheck.ts · blocked.ts", "Rates, totals, s.17(5) blocks"],
  ["ims.ts · payment.ts", "2026 IMS & 180-day Rule 37"],
  ["eway.ts · penalty.ts", "180-day limit, 8h window, s.129"],
  ["returns.ts · notices.ts", "GSTR-1/3B & DRC-01B/C math"],
  ["library.ts · mail.ts", "34 deadlines & pre-LLM filters"],
] as const;

function Architecture({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col gap-3">
      <div className="grid flex-1 grid-cols-2 gap-3">
        <Rv on={step >= 0} className="flex flex-col rounded-2xl bg-card p-3.5 shadow-[var(--shadow-sm)] ring-1 ring-line">
          <div className="flex items-center gap-1.5 text-[0.82rem] font-semibold text-blue"><Cpu className="size-4" />7 Lyzr AI Agents</div>
          <ul className="mt-2.5 space-y-1.5">
            {AGENTS.map(([n, d]) => (
              <li key={n} className="rounded-lg bg-ground px-2.5 py-1.5">
                <div className="text-[0.76rem] font-semibold leading-tight">{n}</div>
                <div className="text-[0.66rem] text-ink-3">{d}</div>
              </li>
            ))}
          </ul>
        </Rv>
        <Rv on={step >= 1} className="flex flex-col rounded-2xl bg-card p-3.5 shadow-[var(--shadow-sm)] ring-1 ring-line">
          <div className="flex items-center gap-1.5 text-[0.82rem] font-semibold text-safe"><ShieldCheck className="size-4" />Deterministic Engine</div>
          <ul className="mt-2.5 space-y-1.5">
            {ENGINE.map(([n, d]) => (
              <li key={n} className="rounded-lg bg-safe-soft/45 px-2.5 py-1.5">
                <div className="font-mono text-[0.7rem] font-semibold text-safe">{n}</div>
                <div className="text-[0.68rem] text-ink-2">{d}</div>
              </li>
            ))}
          </ul>
          <div className="mt-auto rounded-lg border border-dashed border-line-strong px-2.5 py-2 text-[0.68rem] text-ink-2">
            Integer paise math · Zero prompt arithmetic
          </div>
        </Rv>
      </div>
      <Rv on={step >= 2} className="flex items-center justify-between gap-2 rounded-2xl bg-band px-4 py-2.5 text-[0.76rem] text-band-ink">
        <span>Lyzr stores no data · assets deleted after read · Gemini / LLM fallback</span>
        <SimBadge />
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 11. Recorded Evals (For Judges) */
function EvalsScene({ step, evals }: SceneProps) {
  const cards = [
    { k: "Bill reading (62 bills)", v: evals?.fieldAccuracy ?? "—", s: evals ? `p50 ${evals.readP50} · p95 ${evals.readP95}` : "Measured run" },
    { k: "Faded bills flagged", v: evals?.fadedCatch ?? "—", s: "0 wrong faded guesses" },
    { k: "Rule answers & traps", v: evals?.rulesCorrect ?? "—", s: `${evals?.trapRefusal ?? "—"} trap refusal` },
    { k: "Notices & gauntlet", v: evals?.noticesDrafts ?? "—", s: `Math ${evals?.noticesMath ?? "—"} · Gauntlet ${evals?.gauntlet ?? "—"}` },
  ];
  return (
    <div className="absolute inset-0 flex flex-col gap-3">
      <Rv on={step >= 0} className="flex items-center justify-between rounded-2xl bg-band px-4 py-3 text-band-ink">
        <div>
          <div className="text-[0.88rem] font-semibold">Recorded Eval Snapshot</div>
          <div className="font-mono text-[0.7rem] text-band-ink/65">{evals?.runDate ?? "Recorded benchmark run"}</div>
        </div>
        <Chip tone="safe">{evals ? `${evals.passedSuites}/${evals.totalSuites} suites pass` : "Measured"}</Chip>
      </Rv>
      <div className="grid flex-1 grid-cols-2 gap-3">
        {cards.map((c, i) => (
          <Rv key={c.k} on={step >= (i < 2 ? 1 : 2)} d={i * 70} className="flex flex-col justify-between rounded-2xl bg-card p-4 shadow-[var(--shadow-sm)] ring-1 ring-line">
            <div className="text-[0.8rem] font-medium text-ink-2">{c.k}</div>
            <div className="amount my-1 text-[2rem] text-ink">{c.v}</div>
            <div className="flex items-center gap-1.5 text-[0.74rem] text-safe"><CheckCircle2 className="size-3.5 shrink-0" />{c.s}</div>
          </Rv>
        ))}
      </div>
      <Rv on={step >= 2} className="flex items-center justify-between rounded-2xl bg-card px-4 py-3 ring-1 ring-line">
        <span className="text-[0.82rem] text-ink-2">Inspect every bill, rule & notice case</span>
        <a href="/evals" className="press inline-flex items-center gap-1.5 rounded-full bg-mark px-3.5 py-1.5 text-[0.82rem] font-semibold text-ink">
          View test results <ArrowRight className="size-3.5" />
        </a>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 12. Pricing & Unit Economics (For Judges) */
function PricingScene({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <Rv on={step >= 0} className="rounded-2xl bg-card p-4 ring-1 ring-line">
          <div className="text-[0.82rem] font-medium text-ink-2">Free</div>
          <div className="amount mt-1 text-[1.9rem]">₹0<span className="text-[0.85rem] font-normal text-ink-3">/mo</span></div>
          <ul className="mt-2.5 space-y-1 text-[0.74rem] text-ink-2">
            <li>• Up to 10 bills/month</li>
            <li>• Compliance calendar & alerts</li>
            <li>• Cited tax & filing Q&amp;A</li>
          </ul>
        </Rv>
        <Rv on={step >= 1} className="rounded-2xl bg-band p-4 text-band-ink">
          <div className="text-[0.82rem] font-medium text-mark">Lekha Pro</div>
          <div className="amount mt-1 text-[1.9rem] text-mark">₹400<span className="text-[0.85rem] font-normal text-band-ink/70">/mo</span></div>
          <div className="text-[0.7rem] text-band-ink/75">₹4,200/yr (₹350/mo)</div>
          <ul className="mt-2 space-y-1 text-[0.74rem] text-band-ink/90">
            <li>• Unlimited bills + email inbox</li>
            <li>• EN / HI / KN Sarvam voice</li>
            <li>• Credit, e-way &amp; CA pack ZIP</li>
          </ul>
        </Rv>
      </div>
      <Rv on={step >= 2} className="flex-1 rounded-2xl bg-card p-4 shadow-[var(--shadow-sm)] ring-1 ring-line">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.86rem] font-semibold">Modeled Unit Economics (50 bills/mo)</span>
          <Chip tone="safe">~78% loaded (~85% core)</Chip>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-ground p-2.5"><div className="text-[0.68rem] text-ink-3">Pro ARPU</div><div className="amount mt-0.5 text-[1.2rem]">₹350–400</div></div>
          <div className="rounded-xl bg-ground p-2.5"><div className="text-[0.68rem] text-ink-3">Loaded COGS (₹50 core)</div><div className="amount mt-0.5 text-[1.2rem] text-amber">~₹75</div></div>
          <div className="rounded-xl bg-safe-soft p-2.5"><div className="text-[0.68rem] text-safe">Manual CA return</div><div className="amount mt-0.5 text-[1.2rem] text-safe">₹1.5k–3k</div></div>
        </div>
        <div className="mt-2.5 text-[0.72rem] text-ink-3">Direct MSME subscription (₹0 CA commissions; ₹50 core AI/voice/infra + ₹25 gateway/WA/support). Works with your CA via 1-click Tally/Excel/GST exports.</div>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 13. Next */
function Business({ step, links }: SceneProps) {
  const cta = "press flex min-h-11 items-center gap-2.5 rounded-2xl px-4 text-[0.88rem] font-medium";
  const demos = [
    {
      title: "Vijaya Precision Works",
      tag: "6-mistake gauntlet",
      desc: "20 bills, faded receipt OCR, ₹54,000 missing GSTR-2B, blocked catering, 190-day challan, live e-way expiry, and DRC-01C notice.",
      meta: "Demo PIN: 2468",
      href: "/demo?as=owner",
      tone: "bg-mark text-ink",
    },
    {
      title: "Annapoorna Canteen & Mess",
      tag: "MSME compliance",
      desc: "Annual FSSAI FoSCoS fee, Section 43B(h) supplier payment cutoff, and forwarded notice inbox with plain-English steps.",
      meta: "34 statutory items",
      href: "/demo?as=canteen",
      tone: "bg-white/10 text-band-ink ring-1 ring-white/15",
    },
    {
      title: "JanAI Café Kiosk",
      tag: "Assisted workflow",
      desc: "Operator uploads on behalf of an owner with Kannada audio consent and mandatory owner PIN confirmation.",
      meta: "PIN-gated receipts",
      href: "/demo?as=janai",
      tone: "bg-white/10 text-band-ink ring-1 ring-white/15",
    },
  ];
  return (
    <div className="absolute inset-0 flex flex-col gap-3 text-band-ink">
      <Rv on={step >= 0} className="space-y-2.5">
        {demos.map((d, i) => (
          <a key={d.title} href={d.href} className={`lift block rounded-2xl p-4 transition-colors ${i === 0 ? "bg-card text-ink shadow-[var(--shadow)]" : "bg-white/[0.06] text-band-ink ring-1 ring-white/12 hover:ring-white/30"}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                <Store className={`size-4 ${i === 0 ? "text-ink" : "text-mark"}`} strokeWidth={1.75} />
                <span>{d.title}</span>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[0.72rem] font-semibold ${d.tone}`}>{d.tag}</span>
            </div>
            <p className={`mt-1.5 text-[0.78rem] leading-snug ${i === 0 ? "text-ink-2" : "text-band-ink/75"}`}>{d.desc}</p>
            <div className={`mt-2 flex items-center justify-between text-[0.74rem] font-medium ${i === 0 ? "text-ink-3" : "text-mark"}`}>
              <span className="font-mono">{d.meta}</span>
              <span className="inline-flex items-center gap-1">Open demo <ArrowRight className="size-3.5" /></span>
            </div>
          </a>
        ))}
      </Rv>
      <Rv on={step >= 0} className="mt-auto grid grid-cols-2 gap-2">
        {links.telegram ? (
          <a href={links.telegram} target="_blank" rel="noreferrer" className={`${cta} bg-tg text-white hover:bg-tg-deep`}><TelegramIcon className="size-4" />Send a bill on Telegram</a>
        ) : (
          <a href="/try" className={`${cta} bg-mark text-ink hover:brightness-95`}><Store className="size-4" strokeWidth={1.75} />Try live assistant<ArrowRight className="ml-auto size-4" /></a>
        )}
        <a href="/evals" className={`${cta} bg-white/12 text-band-ink ring-1 ring-white/20 hover:ring-white/45`}><CheckCircle2 className="size-4 text-mark" strokeWidth={1.75} />Detailed evals<ArrowRight className="ml-auto size-4" /></a>
      </Rv>
    </div>
  );
}

export const SCENES: Record<string, (p: SceneProps) => React.ReactNode> = {
  bag: Bag, send: Send, hosur: Hosur, faded: Faded, notice: Notice, trucks: Trucks, cafe: Cafe,
  return: Return, talked: Talked, architecture: Architecture, evals: EvalsScene, pricing: PricingScene, business: Business,
};

