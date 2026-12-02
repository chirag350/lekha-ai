"use client";
import { useEffect, useRef, useState } from "react";
import { BookOpenCheck, Compass, FileSpreadsheet, FileText, MailWarning, Pause, Play, ScanText, ShieldCheck, Truck, UserCheck } from "lucide-react";

const ICONS = { BookOpenCheck, Compass, FileSpreadsheet, MailWarning, ScanText, ShieldCheck, Truck, UserCheck };
type IconName = keyof typeof ICONS;

type Node = { label: string; d?: string; icon: IconName };
const W = 1200, H = 440;
const X = { in: 90, router: 380, lane: 760, out: 1100 };
const laneY = (i: number, n: number) => 50 + (i * (H - 100)) / (n - 1);

/**
 * One input, a main processor, parallel lanes, then the person (taste-skill diagram card on the dark band).
 * Pulses run along the lines on a 3.2 s cycle; pause disc bottom-right; reduced motion holds the lines still.
 */
export function PulseDiagram({ input, router: r, lanes: ls, out: o, pause, play }: { input: string; router: Node; lanes: Node[]; out: Node; pause: string; play: string }) {
  const router = { ...r, Icon: ICONS[r.icon] }, out = { ...o, Icon: ICONS[o.icon] }, lanes = ls.map((l) => ({ ...l, Icon: ICONS[l.icon] }));
  const svg = useRef<SVGSVGElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const s = svg.current; if (!s) return;
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) s.pauseAnimations(); else s.unpauseAnimations();
  }, [paused]);
  const n = lanes.length;
  const curve = (x1: number, y1: number, x2: number, y2: number) => `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;
  const paths = [
    { d: `M${X.in + 70},${H / 2} L${X.router - 110},${H / 2}`, delay: 0 },
    ...lanes.map((_, i) => ({ d: curve(X.router + 110, H / 2, X.lane - 100, laneY(i, n)), delay: 0.8 + i * 0.12 })),
    ...lanes.map((_, i) => ({ d: curve(X.lane + 100, laneY(i, n), X.out - 80, H / 2), delay: 1.8 + i * 0.12 })),
  ];
  const pct = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });
  const box = "absolute -translate-x-1/2 -translate-y-1/2 rounded-md border border-white/12 bg-band-2 text-band-ink";
  return (
    <div className="relative mt-14">
      {/* desktop: the drawn diagram */}
      <div className="relative hidden aspect-[1200/440] w-full lg:block" data-visual>
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" aria-hidden="true">
          {paths.map((p, i) => <path key={i} id={`pd-${i}`} d={p.d} fill="none" stroke="rgb(238 240 243 / 0.16)" strokeWidth="1.5" />)}
          {paths.map((p, i) => (
            <circle key={i} r="3.5" fill="#8fa0ff">
              <animateMotion dur="3.2s" begin={`${p.delay}s`} repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.35;1" calcMode="linear"><mpath href={`#pd-${i}`} /></animateMotion>
            </circle>
          ))}
        </svg>
        <div className={`${box} flex items-center gap-2 px-4 py-3`} style={pct(X.in, H / 2)}><FileText className="size-4 text-band-ink/70" /><span className="whitespace-nowrap text-[15px] font-medium">{input}</span></div>
        <div className={`${box} w-[220px] border-[#8fa0ff]/50 px-4 py-3`} style={pct(X.router, H / 2)}>
          <div className="flex items-center gap-2 font-medium"><router.Icon className="size-4 text-[#8fa0ff]" />{router.label}</div>
          {router.d && <p className="mt-1 text-[13px] leading-snug text-band-ink/60">{router.d}</p>}
        </div>
        {lanes.map((l, i) => (
          <div key={l.label} className={`${box} flex w-[200px] items-center gap-2 px-3 py-2`} style={pct(X.lane, laneY(i, n))}>
            <l.Icon className="size-4 shrink-0 text-band-ink/60" strokeWidth={1.75} /><span className="truncate text-[14px]">{l.label}</span>
          </div>
        ))}
        <div className={`${box} w-[170px] border-[#3ddc84]/40 bg-[#0e2a1c] px-4 py-3`} style={pct(X.out, H / 2)}>
          <div className="flex items-center gap-2 font-medium"><out.Icon className="size-4 text-[#3ddc84]" />{out.label}</div>
        </div>
        <button onClick={() => setPaused((p) => !p)} aria-label={paused ? play : pause}
          className="absolute bottom-0 right-0 grid size-9 place-items-center rounded-full border border-white/15 text-band-ink/80 transition-colors hover:border-white/40">
          {paused ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
        </button>
      </div>
      {/* phone and tablet: the same flow as a list */}
      <ol className="space-y-2 lg:hidden" data-visual>
        <li className="flex items-center gap-3 rounded-md border border-white/12 bg-band-2 px-4 py-3"><FileText className="size-4" />{input}</li>
        <li className="rounded-md border border-[#8fa0ff]/50 bg-band-2 px-4 py-3"><div className="flex items-center gap-2 font-medium"><router.Icon className="size-4 text-[#8fa0ff]" />{router.label}</div><p className="mt-1 text-[14px] text-band-ink/60">{router.d}</p></li>
        <li className="grid grid-cols-2 gap-2">{lanes.map((l) => <span key={l.label} className="flex items-center gap-2 rounded-md border border-white/12 bg-band-2 px-3 py-2.5 text-[14px]"><l.Icon className="size-4 shrink-0 text-band-ink/60" />{l.label}</span>)}</li>
        <li className="rounded-md border border-[#3ddc84]/40 bg-[#0e2a1c] px-4 py-3"><div className="flex items-center gap-2 font-medium"><out.Icon className="size-4 text-[#3ddc84]" />{out.label}</div><p className="mt-1 text-[14px] text-band-ink/60">{out.d}</p></li>
      </ol>
      <p className="mt-6 hidden max-w-[60ch] text-[1.05rem] text-band-ink/70 lg:block">{out.d}</p>
    </div>
  );
}
