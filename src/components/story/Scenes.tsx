"use client";
import Link from "next/link";
import { ArrowRight, Calculator, Camera, Compass, FileSpreadsheet, FileWarning, ListChecks, Lock, Mic, Radio, ScanText, ShieldCheck, Truck, UserCheck, Volume2, WifiOff, BookOpenCheck, Store, Globe } from "lucide-react";
import { Chip, SimBadge, TelegramIcon } from "@/components/brand";
import { RESEARCH_IS_DRAFT, TALKS } from "@/story/research";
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
        <Rv on={step >= 1} className="ml-auto text-right text-[0.78rem] leading-tight text-band-ink/60">11 people<br />2 lathes · 1 mill</Rv>
      </Rv>
      <div className="grid grid-cols-5 gap-2">
        {BAG.map(([who, no, amt, n], i) => (
          <Rv key={i} on={step >= 2} d={i * 35}>
            <div className={`relative h-[64px] rounded-[4px] bg-[#fffef9] px-2 py-1.5 text-[#1d1f1c] transition-[box-shadow,opacity] duration-500 ${
              n && step >= 4 ? "shadow-[0_0_0_2.5px_var(--mark)]" : ""} ${!n && step >= 4 ? "opacity-45" : ""}`}>
              <div className="truncate text-[0.68rem] font-semibold leading-tight">{who}</div>
              <div className="font-mono truncate text-[0.6rem] text-[#1d1f1c]/55">{no}</div>
              <div className="font-mono mt-1 text-[0.66rem] tabular-nums">{inr(amt)}</div>
              {n && step >= 4 && <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-mark text-[0.68rem] font-bold text-ink">{n}</span>}
            </div>
          </Rv>
        ))}
      </div>
      <Rv on={step >= 4} d={300} className="flex items-center gap-3 rounded-[6px] border border-dashed border-mark/70 px-3 py-2 text-[0.82rem]">
        <span className="grid size-5 place-items-center rounded-full bg-mark text-[0.68rem] font-bold text-ink">6</span>
        <span><span className="font-semibold">DRC-01C</span> <span className="text-band-ink/65">· a notice about September, not here yet</span></span>
      </Rv>
      <Rv on={step >= 3} className="mt-auto grid grid-cols-3 gap-3 border-t border-white/12 pt-4">
        {[["15–20 h", "a month on GST paperwork"], ["₹1,500–3,000", "to an accountant, per return"], ["8–12%", "of a year's profit on compliance"]].map(([v, k], i) => (
          <Rv key={v} on={step >= 3} d={i * 120}>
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
      <Thread note="Telegram · web" className="absolute right-0 top-0 w-[272px]">
        <Rv on={step >= 0}><FromOwner className="flex items-center gap-2"><Camera className="size-4 text-mark" strokeWidth={1.75} />Photo · bill.jpg</FromOwner></Rv>
        {step === 1 && <FromLekha><span className="shimmer">Reading your bill…</span></FromLekha>}
        <Rv on={step >= 2}>
          <FromLekha>
            <div className="font-semibold">Shakti Steel Stockists</div>
            <div className="font-mono text-[0.78rem] text-ink-3">SSS/2211 · 01 Nov 2026</div>
            <div className="mt-1"><span className="amount text-[1.15rem]">₹1,41,600</span> <span className="text-ink-3">· GST ₹21,600</span></div>
            <div className="mt-1">Is this right?</div>
            <Replies items={["Yes, save", "Fix"]} picked={step >= 3 ? 0 : undefined} />
          </FromLekha>
        </Rv>
        <Rv on={step >= 3}><FromOwner>Yes, save</FromOwner></Rv>
        <Rv on={step >= 3} d={500}>
          <FromLekha>Saved. Shakti Steel has filed, so this credit is safe.<div className="mt-1.5"><Chip tone="safe">₹21,600 credit safe</Chip></div></FromLekha>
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
        <div className="font-semibold">Input tax credit</div>
        <div className="mt-2 flex items-center justify-between gap-2"><span className="text-ink-2">Paid to supplier</span><span className="amount text-[1.05rem]">₹54,000</span></div>
        <div className="my-1.5 ml-1 h-4 border-l-2 border-dashed border-line-strong" />
        <div className="flex items-center justify-between gap-2"><span className="text-ink-2">Off her own tax</span><span className="amount text-[1.05rem] text-safe">−₹54,000</span></div>
        <div className="mt-3"><Chip tone="amber">only after Hosur files</Chip></div>
      </Rv>
      <Thread title="Credit Guard" note="Lekha" className="absolute right-0 top-[44px] w-[280px]">
        <Rv on={step >= 2}>
          <div className="flex items-center justify-between gap-2 rounded-xl bg-ground px-3 py-2">
            <div className="min-w-0"><div className="truncate text-[0.86rem] font-medium">Hosur Castings</div><div className="font-mono text-[0.72rem] text-ink-3">GSTR-2B · November</div></div>
            <Chip tone="risk">Not filed</Chip>
          </div>
        </Rv>
        <Rv on={step >= 3}>
          <div className="px-1"><div className="text-[0.8rem] text-ink-2">Credit at risk</div><div className="amount text-[2rem] text-risk">₹54,000</div></div>
        </Rv>
        <Rv on={step >= 3} d={250}>
          <FromLekha className="max-w-full">
            <div className="text-[0.78rem] text-ink-3">Reminder for Hosur Castings</div>
            <p className="mt-1 text-[0.8rem] leading-snug">Hello Hosur Castings, this is about your invoice HC/26/412 dated 06-11-2026 for ₹3,54,000. It does not show in our GSTR-2B yet, so we can&apos;t take the ₹54,000 tax credit. Could you please file it soon? Thank you!</p>
            <Replies items={["Approve & send", "Edit"]} picked={step >= 4 ? 0 : undefined} />
          </FromLekha>
        </Rv>
        <Rv on={step >= 4}><div className="flex justify-end"><Chip tone="safe">Sent from Vijaya&apos;s phone</Chip></div></Rv>
      </Thread>
    </div>
  );
}

/* ---------------------------------------------------------------- 4. Lunch */
function Lunch({ step }: SceneProps) {
  return (
    <div className="absolute inset-0">
      <Paper className="absolute left-0 top-6 w-[270px] rotate-1 text-[0.66rem]">
        <div className="border-b border-[#1d1f1c]/15 pb-2">
          <div className="flex justify-between"><span className="text-[0.86rem] font-bold">Annapoorna Caterers</span><span className="text-[0.54rem] font-bold tracking-[0.1em]">TAX INVOICE</span></div>
          <div className="text-[#1d1f1c]/55">Rajajinagar, Bengaluru</div>
          <div className="font-mono">29AAPFA6612Q1ZQ · AC/1187 · 10-11-2026</div>
        </div>
        <div className="mt-2 border-b border-[#1d1f1c]/15 pb-1.5">
          <div className="flex justify-between gap-2"><span>Outdoor catering, staff Diwali lunch</span><span className="font-mono">21,250.00</span></div>
          <div className="text-[#1d1f1c]/55">85 plates · SAC 996334</div>
        </div>
        <div className="ml-auto mt-2 w-[70%] space-y-0.5">
          <PRow k="CGST 9%" v={<Lit on={step >= 0}>1,912.50</Lit>} />
          <PRow k="SGST 9%" v={<Lit on={step >= 0} d={120}>1,912.50</Lit>} />
          <PRow k="Total" v="25,075.00" strong className="border-t border-[#1d1f1c]/15 pt-1" />
        </div>
      </Paper>
      <Thread note="Bill check" className="absolute bottom-6 right-0 w-[310px]">
        <Rv on={step >= 1}>
          <FromLekha className="max-w-full">
            <div className="flex items-baseline gap-2"><span className="amount text-[1.6rem]">₹3,825</span><span className="font-medium">no credit</span></div>
            <p className="mt-1 text-[0.84rem] text-ink-2">Food and drinks for staff never give tax credit.</p>
            <div className="mt-2 flex flex-wrap gap-1.5"><Chip tone="ink">Blocked by law</Chip><Law>CGST Act s.17(5)(b)(i)</Law></div>
          </FromLekha>
        </Rv>
        <Rv on={step >= 2}>
          <div className="rounded-xl bg-risk-soft px-3 py-2 text-[0.82rem] text-risk">If claimed: paid back later, with interest <span className="font-mono">(s.50(3))</span>, usually after a notice.</div>
        </Rv>
        <Rv on={step >= 3}>
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <Chip tone="safe">Kept out of November</Chip>
            <span className="rounded-full px-3 py-1 text-[0.8rem] font-medium text-ink-2 ring-1 ring-line-strong">Claim an exception… needs a reason</span>
          </div>
        </Rv>
      </Thread>
    </div>
  );
}

/* ---------------------------------------------------------------- 5. Faded */
function Faded({ step, speaking }: SceneProps) {
  const filled = step >= 5;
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
        <Rv on={step >= 3}>
          <FromLekha>I can&apos;t read the bill number on this one. Can you type it, or send me a voice note?<Replies items={["Type it", "Voice note"]} picked={step >= 4 ? 1 : undefined} /></FromLekha>
        </Rv>
        <Rv on={step >= 4}>
          <FromOwner className="flex items-center gap-2.5">
            <Mic className="size-4 shrink-0 text-mark" />
            <span className={`speak flex h-5 items-center gap-[3px] ${speaking && step === 4 ? "" : "idle"}`} aria-hidden="true">
              {[0.5, 0.9, 0.6, 1, 0.7, 0.4, 0.8, 0.55, 0.9, 0.5, 0.7, 0.35].map((h, i) => (
                <span key={i} className="w-[3px] rounded-full bg-band-ink/80" style={{ height: `${h * 100}%`, "--i": i } as React.CSSProperties} />
              ))}
            </span>
            <span className="text-[0.78rem] tabular-nums text-band-ink/70">0:04</span>
          </FromOwner>
        </Rv>
        <Rv on={step >= 4} d={300}>
          <div className="ml-auto max-w-[88%] text-right text-[0.8rem]">
            <div lang="kn" className="text-ink-2">ಬಿಲ್ ನಂಬರ್ SG 4471 ಅಂತ ಇದೆ.</div>
            <div className="text-ink-3">“It says bill number SG 4471.” · Sarvam Saaras</div>
          </div>
        </Rv>
        <Rv on={step >= 5}>
          <FromLekha>Got it: <span className="font-mono font-semibold">SG/4471</span>. Please check the tax: CGST ₹864, SGST ₹864.<Replies items={["Correct", "Fix"]} /></FromLekha>
        </Rv>
      </Thread>
    </div>
  );
}

/* ---------------------------------------------------------------- 6. Notice */
function Notice({ step }: SceneProps) {
  const rows = [
    { on: step >= 2, why: "Reverse charge", who: "Hubli Roadways", no: "HR/6610", amt: 2000, tone: "safe" as const, chip: "Explained" },
    { on: step >= 2, why: "Filed a month late", who: "Shakti Steel", no: "SSS/2198", amt: 18000, tone: "safe" as const, chip: "Explained", d: 250 },
    { on: step >= 3, why: "Not in GSTR-2B", who: "Mysore Fasteners", no: "MF/1430", amt: 10800, tone: "risk" as const, chip: "Pay via DRC-03" },
  ];
  return (
    <div className="absolute inset-0 flex flex-col gap-3">
      <div className="overflow-hidden rounded-[10px] bg-card shadow-[var(--shadow)] ring-1 ring-line">
        <div className="flex items-center justify-between gap-2 bg-band px-4 py-2.5 text-band-ink">
          <span className="font-semibold">Form GST DRC-01C · Part A</span><span className="font-mono text-[0.72rem] text-band-ink/60">ZD290000071234X</span>
        </div>
        <div className="flex items-end justify-between gap-4 px-4 py-3">
          <div>
            <div className="text-[0.8rem] text-ink-2">Credit in GSTR-3B more than in GSTR-2B · September 2026</div>
            <div className="amount mt-1 text-[2.3rem]">₹30,800</div>
          </div>
          <Rv on={step >= 1} className="text-right">
            <div className="amount text-[2rem] text-risk">7</div>
            <div className="text-[0.75rem] text-ink-3">days to reply</div>
          </Rv>
        </div>
        <Rv on={step >= 1} className="border-t border-line bg-risk-soft/60 px-4 py-2 text-[0.8rem] text-risk">Next GSTR-1 blocked until she replies · <span className="font-mono">Rule 59(6)</span></Rv>
      </div>
      <Thread title="Notice Triage" note="Lekha · September's bills">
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
        <Rv on={step >= 3} d={400}>
          <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 ring-1 ring-line">
            <div><div className="text-[0.86rem] font-semibold">Part B reply · draft</div><div className="text-[0.74rem] text-ink-3">₹20,000 explained, with the bills attached</div></div>
            <Chip tone="amber">Accountant signs</Chip>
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
        <Rv on={step >= 1} className={`flex items-center justify-between gap-2 border-t border-line px-4 py-2 text-[0.84rem] transition-colors duration-500 ${step >= 3 ? "bg-safe-soft" : "bg-amber-soft"}`}>
          <span>{step >= 3 ? "Extended before it ran out" : "Permit ends tonight, 11:59 pm"}</span>
          {step >= 3 ? <Chip tone="safe">Extended</Chip> : <Chip tone="amber">{step >= 3 ? "" : "8-hour window"}</Chip>}
        </Rv>
        <Rv on={step >= 2} className="flex items-center justify-between gap-2 border-t border-line px-4 py-2 text-[0.84rem]">
          <span className="text-ink-2">If stopped after that <Law className="ml-1">s.129</Law></span><span className={`amount text-[1.15rem] ${step >= 3 ? "text-ink-3 line-through decoration-2" : "text-risk"}`}>₹1,80,000</span>
        </Rv>
      </div>
      <Rv on={step >= 4} className="rounded-2xl bg-card px-4 py-3 shadow-[var(--shadow-sm)] ring-1 ring-line">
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
            {CONSENT_KN.map((l, i) => <li key={i}>{i === 2 ? <Lit on={step >= 3} className="text-ink">{l}</Lit> : l}</li>)}
          </ul>
          <Rv on={step >= 4} className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
            <span className="text-[0.82rem]">Owner&apos;s PIN</span>
            <span className="flex gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className="size-3 rounded-full bg-safe" />)}</span>
            <Chip tone="safe">Bill saved</Chip>
          </Rv>
        </div>
      </Rv>
      <Rv on={step >= 4} d={500} className="absolute bottom-4 right-0 w-[262px]">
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
    { k: "Tax on her sales", sub: "8 sale bills", v: 59616, on: step >= 1 },
    { k: "Credit she can use", sub: "7 purchase bills", v: 52524, on: step >= 1, d: 150 },
    { k: "Waiting for suppliers", sub: "HC/26/412 ₹54,000 · SG/4471 ₹1,728", v: 55728, on: step >= 2, tone: "text-amber" },
    { k: "Blocked by law", sub: "AC/1187 · s.17(5)", v: 3825, on: step >= 2, d: 150, tone: "text-ink-3" },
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
        <Rv on={step >= 1} d={300}>
          <div className="flex items-baseline justify-between gap-3 bg-mark px-4 py-3">
            <span className="font-semibold">To pay in cash</span><span className="amount text-[1.75rem]">₹7,092</span>
          </div>
        </Rv>
        <div className="px-4 py-2 text-[0.72rem] text-ink-3">GSTR-1 due 11 Dec · GSTR-3B due 20 Dec</div>
      </div>
      <Rv on={step >= 3 || filed} className="w-[190px]">
        <div className={`rounded-[16px] bg-card p-3 shadow-[var(--shadow)] ring-1 ring-line ${gate.waiting && !filed ? "nudge" : ""}`}>
          <div className="flex items-center gap-1.5 text-[0.86rem] font-semibold"><Lock className="size-3.5" />{filed ? "Approved" : "Approve and file"}</div>
          <div className="mt-0.5 text-[0.72rem] text-ink-3">{filed ? "With the owner's PIN" : gate.waiting ? "Your turn. Type 1234." : "Owner's PIN"}</div>
          <PinPad active={!filed} done={filed} pin={DEMO_PIN} onDone={gate.submit} />
        </div>
        <Rv on={filed} className="mt-3 space-y-2">
          <Chip tone="safe">Filed · 11 Dec 2026</Chip>
          <SimBadge className="!whitespace-normal !text-[0.6rem]" />
        </Rv>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 10. Tally */
function Tally({ step }: SceneProps) {
  const rows = [
    { v: "₹54,000", k: "credit chased", who: "Hosur Castings", on: step >= 1 },
    { v: "₹1,80,000", k: "penalty that never happened", who: "the truck to Pune", on: step >= 1, d: 200 },
    { v: "1 truck", k: "not loaded on an old challan", who: "VPW/DC/014", on: step >= 1, d: 400 },
    { v: "₹20,000", k: "not paid back", who: "the DRC-01C", on: step >= 2 },
    { v: "₹3,825", k: "never claimed", who: "the Diwali lunch", on: step >= 2, d: 200 },
    { v: "1 bill no.", k: "asked, not guessed", who: "Sri Ganesh Hardware", on: step >= 2, d: 400 },
  ];
  return (
    <div className="absolute inset-0 flex flex-col">
      <Paper className="px-6 py-5">
        <div className="flex items-baseline justify-between border-b border-[#1d1f1c]/15 pb-2"><span className="text-[1.05rem] font-bold">November, added up</span><span className="text-[0.72rem] text-[#1d1f1c]/55">Demo: Vijaya Precision Works</span></div>
        <ul className="divide-y divide-[#1d1f1c]/10">
          {rows.map((r) => (
            <Rv key={r.k} on={r.on} d={r.d}>
              <li className="grid grid-cols-[7.5rem_1fr] items-baseline gap-3 py-2.5">
                <span className="amount text-right text-[1.3rem]">{r.v}</span>
                <span className="text-[0.88rem]">{r.k} <span className="text-[#1d1f1c]/55">· {r.who}</span></span>
              </li>
            </Rv>
          ))}
        </ul>
        <Rv on={step >= 2} d={600}>
          <div className="mt-1 flex items-baseline justify-between border-t-2 border-[#1d1f1c] pt-3">
            <span className="font-semibold">At stake this month</span><span className="amount bg-mark px-1.5 text-[1.8rem]">₹2,57,825</span>
          </div>
        </Rv>
      </Paper>
      <Rv on={step >= 3} className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[0.9rem] font-medium">Her part:</span>
        <Chip tone="ink" size="md">20 photos</Chip><Chip tone="ink" size="md">1 voice note</Chip><Chip tone="ink" size="md">her PIN</Chip>
        <span className="ml-auto"><Chip tone="safe" size="md">6 of 6 caught</Chip></span>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 11. The idea */
function Idea({ step }: SceneProps) {
  const rows = [
    ["You type every bill in", "You send a photo, PDF or voice note", 1],
    ["One language, typed", "English, हिन्दी, ಕನ್ನಡ, by voice too", 1],
    ["A report at month-end", "A warning in rupees, the day the bill comes", 2],
    ["Files when you click", "Waits for a person's PIN, and logs who said yes", 2],
    ["Guesses, or leaves a blank", "Asks", 3],
    ["Answers from memory", "Answers from 32 dated, sourced rules, or says “not sure”", 3],
  ] as const;
  return (
    <div className="absolute inset-0 flex flex-col justify-center">
      <div className="overflow-hidden rounded-[18px] bg-card shadow-[var(--shadow)] ring-1 ring-line">
        <div className="grid grid-cols-2 border-b border-line text-[0.84rem] font-medium">
          <span className="px-4 py-3 text-ink-3">The usual way</span>
          <span className="flex items-center gap-2 bg-band px-4 py-3 text-band-ink">Lekha</span>
        </div>
        {rows.map(([a, b, s], i) => (
          <Rv key={a} on={step >= 0} d={i * 60}>
            <div className="grid grid-cols-2 border-b border-line last:border-0">
              <span className={`px-4 py-3 text-[0.88rem] text-ink-3 transition-opacity duration-500 ${step >= s ? "line-through decoration-line-strong" : ""}`}>{a}</span>
              <span className="px-4 py-3 text-[0.92rem] font-medium"><Lit on={step >= s}>{b}</Lit></span>
            </div>
          </Rv>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 12. Inside one bill */
const AGENTS = [
  { k: "Router", Icon: Compass, ev: "photo → bill", s: 99 },
  { k: "Reader", Icon: Camera, ev: "HC/26/412 · ₹3,54,000", s: 1 },
  { k: "Verifier", Icon: ListChecks, ev: "second reading agrees", s: 1 },
  { k: "Intake", Icon: ScanText, ev: "IGST 18% · HSN 7325", s: 99 },
  { k: "Credit Guard", Icon: ShieldCheck, ev: "GSTR-2B: not filed", s: 2 },
  { k: "Truck Shield", Icon: Truck, ev: "860 km · KA51AC7788", s: 2 },
  { k: "Return", Icon: FileSpreadsheet, ev: "November draft", s: 2 },
  { k: "GST Rules", Icon: BookOpenCheck, ev: "CGST s.17(5)(b)(i)", s: 2 },
  { k: "Notice Triage", Icon: FileWarning, ev: "DRC-01C · 7 days", s: 99 },
] as const;
function Inside({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col gap-[3px]">
      <div className="mb-1 flex items-center justify-between text-[0.8rem] text-ink-3"><span>9 Lyzr agents · one bill&apos;s trail</span><span className="font-mono">audit_log</span></div>
      {AGENTS.map(({ k, Icon, ev, s }, i) => (
        <Rv key={k} on={step >= 0} d={i * 50}>
          <div className={`grid grid-cols-[1.75rem_7.5rem_1fr] items-center gap-3 rounded-xl px-2.5 py-[0.3rem] transition-colors duration-500 ${step >= s && step < s + 1 ? "bg-mark" : step >= s ? "bg-mark-soft" : ""}`}>
            <span className="grid size-7 place-items-center rounded-full bg-card ring-1 ring-line"><Icon className="size-3.5" strokeWidth={1.75} /></span>
            <span className="text-[0.92rem] font-medium">{k}</span>
            <span className="font-mono truncate text-right text-[0.72rem] text-ink-3">{ev}</span>
          </div>
        </Rv>
      ))}
      <Rv on={step >= 3} className="mt-2 flex items-center gap-3 rounded-xl bg-band px-3 py-2.5 text-band-ink">
        <Calculator className="size-5 text-mark" strokeWidth={1.75} />
        <div className="min-w-0 flex-1"><div className="text-[0.9rem] font-semibold">Tax maths: plain code, with tests</div><div className="font-mono text-[0.7rem] text-band-ink/60">src/gst · IMS · s.17(5) · Rule 37 · e-way limits · s.129</div></div>
      </Rv>
      <Rv on={step >= 3} d={250} className="flex items-center gap-3 rounded-xl bg-mark px-3 py-2.5">
        <UserCheck className="size-5" strokeWidth={1.75} /><span className="text-[0.9rem] font-semibold">A person says yes</span><span className="ml-auto text-[0.76rem] text-ink/70">PIN · logged</span>
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 13. Bill of materials */
const BOM = [
  { n: "01", part: "Agents", made: "Lyzr · 9 agents on GPT-6 Luna", s: 1 },
  { n: "02", part: "Bill reading", made: "OpenRouter: Gemini 3.1 Flash-Lite, DeepSeek v4.1 Flash fallback", s: 1 },
  { n: "03", part: "Voice", made: "Sarvam Saaras v4 (in) · Bulbul v4 (out)", s: 2 },
  { n: "04", part: "App", made: "Next.js 16 · TypeScript · Tailwind · next-intl", s: 3 },
  { n: "05", part: "Data", made: "Postgres + pgvector · Drizzle · Supabase Storage", s: 3 },
  { n: "06", part: "Jobs", made: "Upstash QStash · outbox retries · 5-min scheduler", s: 3 },
  { n: "07", part: "Channels", made: "Telegram Bot API (grammY) · web · WhatsApp Cloud API (built, off)", s: 3 },
  { n: "08", part: "Test sets", made: "50 bills + answer key · 30 rule Qs (6 traps) · 10 notices · 20-bill month", s: 4 },
  { n: "09", part: "Rule library", made: "32 dated rules · CBIC, GSTN, e-way bill sources", s: 4 },
  { n: "10", part: "Checks", made: "Vitest (tax code) · Promptfoo (AI) · gauntlet 6/6", s: 4 },
  { n: "11", part: "Govt. side", made: "Mock GST portal behind one connector · SIMULATED", s: 99 },
];
function Stack({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[10px] bg-card text-[0.8rem] shadow-[var(--shadow)] ring-1 ring-ink">
      <div className="grid grid-cols-[2.4rem_6.6rem_1fr] border-b border-ink bg-ground text-[0.72rem] font-medium text-ink-2">
        <span className="border-r border-line px-2 py-2">No.</span><span className="border-r border-line px-2 py-2">Part</span><span className="px-2 py-2">Made with</span>
      </div>
      {BOM.map((r, i) => (
        <Rv key={r.n} on={step >= 0} d={i * 40}>
          <div className={`grid grid-cols-[2.4rem_6.6rem_1fr] border-b border-line transition-colors duration-500 ${step >= r.s && step < r.s + 1 ? "bg-mark" : step >= r.s ? "bg-mark-soft/70" : ""}`}>
            <span className="font-mono border-r border-line px-2 py-[0.42rem] text-ink-3">{r.n}</span>
            <span className="border-r border-line px-2 py-[0.42rem] font-semibold">{r.part}</span>
            <span className="px-2 py-[0.42rem] leading-snug">{r.made}</span>
          </div>
        </Rv>
      ))}
      <div className="absolute inset-x-0 bottom-0 grid grid-cols-[1fr_auto_auto] border-t border-ink text-[0.7rem]">
        <span className="border-r border-line px-3 py-2"><span className="text-ink-3">Title</span><br /><span className="font-semibold">Lekha.ai, bill of materials</span></span>
        <span className="border-r border-line px-3 py-2"><span className="text-ink-3">Rev.</span><br /><span className="font-mono">Dec 2026</span></span>
        <span className="px-3 py-2"><span className="text-ink-3">Drawn by</span><br /><span className="font-semibold">wrapchiktech</span></span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 14. What broke */
const LOG = [
  { bad: "The reader invented numbers it couldn't see", fix: "Two readings must agree; any disagreement becomes a question", ref: "6e5f6fc", s: 1 },
  { bad: "Tempted to make the demo look fully checked", fix: "Unknown stays “not checked yet”; government side says SIMULATED", ref: "adr/0001", s: 2 },
  { bad: "WhatsApp needs weeks of Meta review for AI bots", fix: "Built behind a switch; live on Telegram and the web", ref: "judge-access.md", s: 3 },
  { bad: "The 6-mistake test failed a day after it passed", fix: "Test the rule (over 180 days), not the date", ref: "0fb3546", s: 4 },
  { bad: "Lyzr didn't offer the model we planned for", fix: "Agents on GPT-6 Luna, with an OpenRouter fallback", ref: "d8684e1", s: 4 },
  { bad: "Billed for a model we thought was free", fix: "Free models named explicitly and tried first", ref: "llm.ts", s: 4 },
];
function Build({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col gap-2">
      <div className="grid grid-cols-[1fr_1fr] gap-3 px-1 text-[0.76rem] font-medium text-ink-3"><span>What went wrong</span><span>What we changed</span></div>
      {LOG.map((r, i) => (
        <Rv key={r.ref} on={step >= Math.min(r.s, i < 4 ? r.s : 4)} d={i >= 4 ? (i - 3) * 400 : 0}>
          <div className={`grid grid-cols-[1fr_1fr] gap-3 rounded-xl bg-card p-3 ring-1 transition-shadow duration-500 ${step === r.s && i < 4 ? "shadow-[0_0_0_2.5px_var(--mark)] ring-transparent" : "ring-line"}`}>
            <span className="text-[0.84rem] leading-snug text-risk">{r.bad}</span>
            <span className="text-[0.84rem] font-medium leading-snug">{r.fix}<span className="font-mono mt-1 block text-[0.68rem] font-normal text-ink-3">{r.ref}</span></span>
          </div>
        </Rv>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- 15. Who we talked to */
function Talked({ step }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col gap-3">
      {RESEARCH_IS_DRAFT && (
        <div className="rounded-xl border border-dashed border-amber px-3 py-2 text-[0.8rem] text-amber">Draft. The team will replace these notes with their own before the finale.</div>
      )}
      {TALKS.map((t, i) => (
        <Rv key={t.who} on={step >= i + 1}>
          <div className={`rounded-2xl bg-card p-4 ring-1 transition-shadow duration-500 ${step === i + 1 ? "shadow-[0_0_0_2.5px_var(--mark)] ring-transparent" : "ring-line"}`}>
            <div className="text-[0.92rem] font-semibold">{t.who}</div>
            <p className="mt-1 text-[0.86rem] leading-snug text-ink-2">{t.said}</p>
            <div className="mt-2 flex items-start gap-2 text-[0.84rem]"><ArrowRight className="mt-0.5 size-4 shrink-0" strokeWidth={2} /><span className="font-medium">{t.changed}</span></div>
          </div>
        </Rv>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- 16. Business */
function Business({ step }: SceneProps) {
  const tiles = [
    { k: "Owner", v: "Free", sub: "Plus ₹299–499 a month", on: step >= 0, hi: step === 0 || step === 1 },
    { k: "Accountant", v: "₹99–149", sub: "per client, a month", on: step >= 0, hi: step === 0 },
    { k: "Referral", v: "₹200 + 20%", sub: "first return, then Plus for 12 months", on: step >= 2, hi: step === 2 },
  ];
  const road = ["90-day pilot · 3 accountants, 10 businesses", "Trade bodies, transporter unions, JanAI Cafés", "Referrals from accountants", "More states and languages", "Lending add-ons, only with consent"];
  return (
    <div className="absolute inset-0 flex flex-col gap-3 text-ink">
      <div className="grid grid-cols-3 gap-2">
        {tiles.map((t) => (
          <Rv key={t.k} on={t.on}>
            <div className={`h-full rounded-2xl p-3.5 transition-colors duration-500 ${t.hi ? "bg-mark" : "bg-card"}`}>
              <div className="text-[0.78rem] text-ink-2">{t.k}</div>
              <div className="amount mt-1 text-[1.35rem]">{t.v}</div>
              <div className="mt-1 text-[0.72rem] leading-snug text-ink-2">{t.sub}</div>
            </div>
          </Rv>
        ))}
      </div>
      <Rv on={step >= 1} className="rounded-2xl bg-card p-4">
        <div className="flex items-baseline justify-between text-[0.8rem]"><span className="font-semibold">One business, one month</span><span className="text-ink-3">pilot prices</span></div>
        <div className="mt-3 space-y-2 text-[0.78rem]">
          <div className="grid grid-cols-[6.5rem_1fr] items-center gap-2"><span className="text-ink-2">Cost to serve</span><span className="flex items-center gap-2"><span className="h-3 rounded-full bg-ink-3" style={{ width: "36%" }} /><span className="amount">~₹60</span></span></div>
          <div className="grid grid-cols-[6.5rem_1fr] items-center gap-2"><span className="text-ink-2">Accountant pays</span><span className="flex items-center gap-2"><span className="h-3 rounded-full bg-safe" style={{ width: "60%" }} /><span className="amount">₹99–149</span></span></div>
        </div>
      </Rv>
      <Rv on={step >= 2} className="rounded-2xl bg-card p-4">
        <div className="text-[0.8rem] font-semibold">How it grows</div>
        <ol className="mt-2 space-y-1.5">
          {road.map((r, i) => (
            <li key={r} className="flex items-center gap-2.5 text-[0.8rem]"><span className={`grid size-5 shrink-0 place-items-center rounded-full text-[0.66rem] font-bold ${i === 0 ? "bg-mark text-ink" : "bg-ground-2 text-ink-2"}`}>{i + 1}</span>{r}</li>
          ))}
        </ol>
      </Rv>
      <Rv on={step >= 3} className="flex flex-wrap gap-1.5">
        {["A language = 1 message file", "Mock portal → licensed provider: 1 connector", "One engine for every channel"].map((c) => (
          <span key={c} className="rounded-full bg-mark px-3 py-1 text-[0.76rem] font-medium text-ink">{c}</span>
        ))}
      </Rv>
    </div>
  );
}

/* ---------------------------------------------------------------- 17. Team */
function Team({ step, links }: SceneProps) {
  const cta = "press flex min-h-12 items-center gap-3 rounded-2xl px-4 text-[0.95rem] font-medium";
  return (
    <div className="absolute inset-0 flex flex-col text-band-ink">
      <ul className="space-y-1">
        {TEAM.map((n, i) => (
          <Rv key={n} on={step >= 0} d={i * 160}>
            <li className="text-[2.1rem] font-semibold leading-[1.15] tracking-[-0.03em]">{n}</li>
          </Rv>
        ))}
      </ul>
      <Rv on={step >= 0} d={700} className="mt-3 text-[0.9rem] text-band-ink/65">wrapchiktech · Tech4Bharat GAVS Hackathon 2026 · Problem 3.1</Rv>
      <Rv on={step >= 1} className="mt-auto grid grid-cols-2 gap-2">
        <a href="/demo?as=gauntlet" className={`${cta} col-span-2 bg-mark text-ink hover:brightness-95`}><Store className="size-5" strokeWidth={1.75} />Open Vijaya&apos;s shop (demo)<ArrowRight className="ml-auto size-4" /></a>
        {links.telegram && <a href={links.telegram} target="_blank" rel="noreferrer" className={`${cta} bg-tg text-white hover:bg-tg-deep`}><TelegramIcon className="size-5" />Send Lekha a bill</a>}
        <Link href="/#try" className={`${cta} bg-white/8 ring-1 ring-white/20 hover:ring-white/50`}><Globe className="size-5" strokeWidth={1.75} />Try it here</Link>
        <a href="/live" className={`${cta} bg-white/8 ring-1 ring-white/20 hover:ring-white/50 ${links.telegram ? "col-span-2" : ""}`}><Radio className="size-5 text-mark" strokeWidth={1.75} />Watch messages arrive live</a>
      </Rv>
    </div>
  );
}

export const SCENES: Record<string, (p: SceneProps) => React.ReactNode> = {
  bag: Bag, send: Send, hosur: Hosur, lunch: Lunch, faded: Faded, notice: Notice, trucks: Trucks, cafe: Cafe,
  return: Return, tally: Tally, idea: Idea, inside: Inside, stack: Stack, build: Build, talked: Talked, business: Business, team: Team,
};

