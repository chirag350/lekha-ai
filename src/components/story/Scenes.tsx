"use client";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, Calculator, Camera, Compass, FileWarning, Globe, Lock, Mic, Radio, ShieldCheck, Store, Truck, Volume2, WifiOff } from "lucide-react";
import { Chip, SimBadge, TelegramIcon } from "@/components/brand";
import { TALKS } from "@/story/research";
import { DEMO_PIN, TEAM } from "@/story/script";
import { FromLekha, FromOwner, Law, Lit, Paper, PinPad, Plate, PRow, Replies, Rv, Thread, inr } from "./parts";

export type SceneProps = {
  /** Index of the line being spoken; Infinity shows the finished scene. */
  step: number;
  /** The voice is playing right now (for the voice-note and Listen animations). */
  speaking: boolean;
  gate: { waiting: boolean; done: boolean; submit: () => void };
  links: { telegram: string | null };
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
        <span><span className="font-semibold">DRC-01C + FSSAI + ESI + 43B(h)</span> <span className="text-band-ink/65">· statutory dates buried outside billing apps</span></span>
      </Rv>
      <Rv on={step >= 2} className="mt-auto grid grid-cols-3 gap-3 border-t border-white/12 pt-4">
        {[["₹20,000", "real FSSAI fine heard in field"], ["₹100/day", "Form D-1 & late fee exposure"], ["₹54,000", "at-risk GST credit frozen"]].map(([v, k], i) => (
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
        <Rv on={step >= 0}><FromOwner className="flex items-center gap-2"><Camera className="size-4 text-mark" strokeWidth={1.75} />Photo + mail forwarded</FromOwner></Rv>
        <Rv on={step >= 1}>
          <FromLekha>
            <div className="font-semibold">Shakti Steel · ₹1,41,600</div>
            <div className="mt-1 text-[0.8rem] text-ink-2">Pollution CTO renewal (2 Jan) pinned from forwarded mail.</div>
            <Replies items={["Yes, save", "Pause / edit"]} picked={step >= 3 ? 0 : undefined} />
          </FromLekha>
        </Rv>
        <Rv on={step >= 3}><FromOwner>Yes, save</FromOwner></Rv>
        <Rv on={step >= 3} d={350}>
          <FromLekha>Saved &amp; scheduled. Custom dates and alerts remain under your control.<div className="mt-1.5 flex flex-wrap gap-1.5"><Chip tone="safe">₹21,600 credit safe</Chip><Chip tone="ink">CTO pinned</Chip></div></FromLekha>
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
        <div className="font-semibold">Diwali staff lunch · s.17(5)</div>
        <div className="mt-1.5 flex items-center justify-between gap-2"><span className="text-ink-2">Annapoorna</span><span className="amount text-[1.05rem] text-risk">₹3,825</span></div>
        <div className="mt-2"><Chip tone="ink">Food credit blocked</Chip></div>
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
            <p className="mt-1 text-[0.8rem] leading-snug">Hello Hosur Castings, invoice HC/26/412 (₹3,54,000) is not in our GSTR-2B yet, holding ₹54,000 credit. Please file soon!</p>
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
        <div className="mt-2.5 text-[0.76rem] text-ink-3">Nothing is filled in by guessing.</div>
      </Rv>
      <Thread note="Telegram · web" className="absolute right-0 top-0 w-[280px]">
        <Rv on={step >= 2}>
          <FromLekha>I can&apos;t read the bill number cleanly. Type it, edit it on the web, or send a voice note?<Replies items={["Edit", "Voice note"]} picked={step >= 3 ? 1 : undefined} /></FromLekha>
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
            <div className="text-ink-3">“It says bill number SG 4471.” · Sarvam Saaras</div>
          </div>
        </Rv>
        <Rv on={step >= 4}>
          <FromLekha>Got it: <span className="font-mono font-semibold">SG/4471</span>. Confirm tax manually: CGST ₹864, SGST ₹864.<Replies items={["Correct", "Edit fields"]} /></FromLekha>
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
            <div className="text-[0.8rem] text-ink-2">GSTR-3B vs 2B gap · Sep 2026 + TDS short payment</div>
            <div className="amount mt-1 text-[2.3rem]">₹30,800</div>
          </div>
          <Rv on={step >= 0} className="text-right">
            <div className="amount text-[2rem] text-risk">7</div>
            <div className="text-[0.75rem] text-ink-3">days to reply</div>
          </Rv>
        </div>
        <Rv on={step >= 0} className="border-t border-line bg-risk-soft/60 px-4 py-2 text-[0.8rem] text-risk">Next GSTR-1 blocked until she replies · <span className="font-mono">Rule 59(6)</span></Rv>
      </div>
      <Thread title="Notice & Inbox Triage" note="Lekha · September">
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
            <div><div className="text-[0.86rem] font-semibold">Part B draft + TRACES deadline pinned</div><div className="text-[0.74rem] text-ink-3">₹20,000 explained · ITNS 281 added to calendar</div></div>
            <Chip tone="amber">Owner reviews · CA if unsure</Chip>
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
        <div className="flex items-center justify-between gap-2 border-b border-line bg-ground px-4 py-2"><span className="text-[0.86rem] font-semibold">E-way bill · Truck Shield</span><SimBadge /></div>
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
          <span className="text-ink-2">If stopped after that <Law className="ml-1">s.129</Law></span><span className={`amount text-[1.15rem] ${step >= 1 ? "text-ink-3 line-through decoration-2" : "text-risk"}`}>₹1,80,000</span>
        </Rv>
      </div>
      <Rv on={step >= 2} className="rounded-2xl bg-card px-4 py-3 shadow-[var(--shadow-sm)] ring-1 ring-line">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0"><div className="text-[0.86rem] font-semibold">Delivery challan <span className="font-mono font-normal">VPW/DC/014</span></div><div className="text-[0.76rem] text-ink-3">Gear blanks to Hosur Heat Treaters · dated 190 days ago</div></div>
          <Chip tone="risk">No e-way bill</Chip>
        </div>
        <div className="mt-1.5 text-[0.76rem] text-ink-2">Documents over 180 days old are refused (from 1 Jan 2025). Told before loading.</div>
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
      <Rv on={step >= 0} className="absolute left-0 top-0 inline-flex items-center gap-2 rounded-full bg-risk-soft px-3 py-1.5 text-[0.8rem] font-medium text-risk">
        <WifiOff className="size-4" strokeWidth={2} />Shop internet down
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
    { k: "Credit she can use", sub: "7 eligible bills (excl. ₹3,825 s.17(5))", v: 52524, on: step >= 0, d: 120 },
    { k: "Waiting for suppliers", sub: "HC/26/412 ₹54,000 · SG/4471 ₹1,728", v: 55728, on: step >= 0, tone: "text-amber" },
    { k: "Protected overall", sub: "ITC + s.129 fine + DRC-01C + s.17(5)", v: 257825, on: step >= 0, d: 150, tone: "text-safe" },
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
        <div className="px-4 py-2 text-[0.72rem] text-ink-3">GSTR-1 due 11 Dec · GSTR-3B due 20 Dec</div>
      </div>
      <Rv on={step >= 1 || filed} className="w-[190px]">
        <div className={`rounded-[16px] bg-card p-3 shadow-[var(--shadow)] ring-1 ring-line ${gate.waiting && !filed ? "nudge" : ""}`}>
          <div className="flex items-center gap-1.5 text-[0.86rem] font-semibold"><Lock className="size-3.5" />{filed ? "Approved" : "Approve and file"}</div>
          <div className="mt-0.5 text-[0.72rem] text-ink-3">{filed ? "With the owner's PIN" : gate.waiting ? `Your turn. Type ${DEMO_PIN}.` : "Owner's PIN"}</div>
          <PinPad active={!filed} done={filed} pin={DEMO_PIN} onDone={gate.submit} />
        </div>
        <Rv on={filed} className="mt-3 space-y-2">
          <Chip tone="safe">Filed · Compliance Pack ready</Chip>
          <SimBadge className="!whitespace-normal !text-[0.6rem]" />
        </Rv>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 9. 7 Lyzr agents & deterministic engine */
const AGENTS = [
  { k: "Router & Intake", Icon: Compass, ev: "EN / HI / KN voice + text", s: 0 },
  { k: "Reader & Verifier", Icon: Camera, ev: "dual-pass image OCR · asks if unsure", s: 1 },
  { k: "Credit & Truck Shield", Icon: ShieldCheck, ev: "deterministic TS · IMS · 180d checks", s: 1 },
  { k: "Compliance Rules", Icon: BookOpenCheck, ev: "cited GST, FSSAI, TDS, ESI, 43B(h)", s: 2 },
  { k: "Inbox & Notice Triage", Icon: FileWarning, ev: "vendor PDFs + TRACES, FSSAI mail", s: 2 },
  { k: "Returns & Exports", Icon: Truck, ev: "exact rupee math · Tally/Excel/JSON", s: 2 },
] as const;
function Idea({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col gap-2">
      <div className="flex items-center justify-between text-[0.8rem] text-ink-3"><span>7 Lyzr agents + deterministic TypeScript engine</span><span className="font-mono">Next.js 16 · Postgres</span></div>
      {AGENTS.map(({ k, Icon, ev, s }, i) => (
        <Rv key={k} on={step >= 0} d={i * 40}>
          <div className={`grid grid-cols-[1.8rem_9.2rem_1fr] items-center gap-3 rounded-xl px-3 py-2 transition-colors duration-500 ${step >= s && step < s + 2 ? "bg-mark" : step >= s ? "bg-card ring-1 ring-line" : "bg-card/60 ring-1 ring-line"}`}>
            <span className="grid size-7 place-items-center rounded-full bg-card ring-1 ring-line"><Icon className="size-3.5" strokeWidth={1.75} /></span>
            <span className="text-[0.88rem] font-semibold">{k}</span>
            <span className="font-mono truncate text-right text-[0.72rem] text-ink-2">{ev}</span>
          </div>
        </Rv>
      ))}
      <Rv on={step >= 2} className="mt-1 rounded-xl border border-line bg-card px-3.5 py-2.5 text-[0.8rem]">
        <div className="font-semibold text-safe">Grounded Rules + Qualified CA Fallback</div>
        <div className="mt-0.5 text-ink-2">FSSAI D-1, FoSCoS annual fees, 43B(h) &amp; GST rules cite law directly; out-of-library questions refuse cleanly and suggest checking with a CA.</div>
      </Rv>
      <Rv on={step >= 3} className="rounded-xl bg-band px-3.5 py-2.5 text-band-ink">
        <div className="flex items-center gap-2 text-[0.84rem] font-semibold"><Calculator className="size-4 text-mark" />Pure TypeScript Tax Math + Inline Manual Edit</div>
        <div className="mt-0.5 font-mono text-[0.7rem] text-band-ink/65">Zero LLM arithmetic · pgvector RAG · QStash retries · ASP/GSP roadmap</div>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 10. Real MSME owners we heard */
function Talked({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col gap-2.5 overflow-y-auto pr-1">
      {TALKS.map((t, i) => (
        <Rv key={t.who} on={step >= i}>
          <div className={`rounded-2xl bg-card p-3.5 ring-1 transition-shadow duration-500 ${step === i + 1 || (step === 0 && i === 0) ? "shadow-[0_0_0_2.5px_var(--mark)] ring-transparent" : "ring-line"}`}>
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

/* ---------------------------------------------------------------- 11. Pricing, growth & Team */
function Business({ step, links }: SceneProps) {
  const tiles = [
    { k: "Free Plan", v: "₹0/mo", sub: "Up to 10 bills/mo · compliance calendar, basic reminders & Q&A", on: step >= 0, hi: false },
    { k: "Lekha Pro", v: "₹400/mo", sub: "Unlimited bills · ₹350/mo billed yearly (₹4,200/yr) · voice, hi@lekhaai.xyz & exports", on: step >= 0, hi: true },
  ];
  const cta = "press flex min-h-11 items-center gap-2.5 rounded-2xl px-4 text-[0.88rem] font-medium";
  return (
    <div className="absolute inset-0 flex flex-col gap-3 text-ink">
      <div className="grid grid-cols-2 gap-2.5">
        {tiles.map((t) => (
          <Rv key={t.k} on={t.on}>
            <div className={`h-full rounded-2xl p-3.5 transition-colors duration-500 ${t.hi ? "bg-mark" : "bg-card"}`}>
              <div className="text-[0.78rem] font-medium text-ink-2">{t.k}</div>
              <div className="amount mt-1 text-[1.45rem]">{t.v}</div>
              <div className="mt-1 text-[0.72rem] leading-snug text-ink-2">{t.sub}</div>
            </div>
          </Rv>
        ))}
      </div>
      <Rv on={step >= 2} className="rounded-2xl bg-card p-4">
        <div className="text-[0.78rem] font-semibold uppercase tracking-wide text-ink-3">Team wrapchiktech · PS 3.1</div>
        <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 text-[0.98rem] font-semibold">
          {TEAM.map((n) => <span key={n}>{n}</span>)}
        </div>
        <p className="mt-2 text-[0.78rem] text-ink-2">Direct-to-MSME focus across GST (with 2026 IMS), FSSAI, ESI/PF, TDS &amp; MSME 43B(h), plus 1-click CA Compliance Pack exports.</p>
      </Rv>
      <Rv on={step >= 2} className="mt-auto grid grid-cols-2 gap-2 text-band-ink">
        <a href="/demo?as=owner" className={`${cta} bg-mark text-ink hover:brightness-95`}><Store className="size-4" strokeWidth={1.75} />Vijaya Machine Shop<ArrowRight className="ml-auto size-4" /></a>
        <a href="/demo?as=canteen" className={`${cta} bg-white/15 ring-1 ring-white/25 hover:ring-white/50`}><Store className="size-4 text-mark" strokeWidth={1.75} />Annapoorna Canteen<ArrowRight className="ml-auto size-4" /></a>
        {links.telegram && <a href={links.telegram} target="_blank" rel="noreferrer" className={`${cta} bg-tg text-white hover:bg-tg-deep`}><TelegramIcon className="size-4" />Send Lekha a bill</a>}
        <Link href="/judges" className={`${cta} bg-white/10 ring-1 ring-white/20 hover:ring-white/50 ${links.telegram ? "" : "col-span-2"}`}><Globe className="size-4" strokeWidth={1.75} />For Judges &amp; Architecture</Link>
        <a href="/evals" className={`${cta} col-span-2 bg-white/10 ring-1 ring-white/20 hover:ring-white/50`}><Radio className="size-4 text-mark" strokeWidth={1.75} />View Live Eval Scorecard</a>
      </Rv>
    </div>
  );
}

export const SCENES: Record<string, (p: SceneProps) => React.ReactNode> = {
  bag: Bag, send: Send, hosur: Hosur, faded: Faded, notice: Notice, trucks: Trucks, cafe: Cafe,
  return: Return, idea: Idea, talked: Talked, business: Business,
};

