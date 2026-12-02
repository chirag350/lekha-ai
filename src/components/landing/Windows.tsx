import { getTranslations } from "next-intl/server";
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, FileSpreadsheet, Home, Lock, Receipt, Search, ShieldCheck, Truck } from "lucide-react";
import { Chip, LogoMark, SimBadge } from "@/components/brand";

/** The app's window chrome: a slim bar with the mark and the business, then the screen. */
export function Chrome({ children, title, className = "" }: { children: React.ReactNode; title: string; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-lg bg-card shadow-[var(--shadow-lg)] ring-1 ring-black/10 ${className}`}>
      <div className="flex h-10 items-center gap-2.5 border-b border-line bg-[#f7f8fa] px-4">
        <LogoMark size={20} />
        <span className="text-[13px] font-medium">Lekha.ai</span>
        <span className="text-[13px] text-ink-3">· {title}</span>
      </div>
      {children}
    </div>
  );
}

/** Hero: the owner's "Needs your OK" list, the way the web app shows it (demo business, sample bills). */
export async function AppWindow() {
  const t = await getTranslations();
  const rows = [
    { Icon: FileSpreadsheet, a: t("lp.win_return"), b: "₹2,697", chip: <Chip tone="blue">{t("lp.win_approve")}</Chip> },
    { Icon: ShieldCheck, a: "Kaveri Steel Traders", m: "KST-2340", b: "₹1,764", chip: <Chip tone="risk">{t("lp.win_risk")}</Chip>, risk: true },
    { Icon: Receipt, a: "Sri Ganesh Hardware", m: "—", b: "₹18,880", chip: <Chip tone="amber">{t("lp.win_unclear")}</Chip> },
    { Icon: Truck, a: "Ravi Constructions", m: "MH/26-27/0413", b: "₹1,13,280", chip: <Chip tone="blue">{t("lp.win_eway")}</Chip> },
    { Icon: ShieldCheck, a: "Shree Cement Distributors", m: "SCD/1184", b: "₹11,520", chip: <Chip tone="safe">{t("lp.win_safe")}</Chip> },
  ];
  return (
    <Chrome title="Manjunath Hardware" className="h-full">
      <div className="flex h-full">
        <div className="hidden w-14 shrink-0 flex-col items-center gap-2 border-r border-line py-4 text-ink-3 sm:flex">
          {[Home, Receipt, ShieldCheck, Truck, FileSpreadsheet].map((I, i) => <span key={i} className={`grid size-9 place-items-center rounded-md ${i === 0 ? "bg-ink text-band-ink" : ""}`}><I className="size-[18px]" strokeWidth={1.75} /></span>)}
        </div>
        <div className="min-w-0 flex-1 pb-6 pr-[76px]">
          <div className="grid grid-cols-2 gap-px border-b border-line bg-line">
            <div className="bg-card px-5 py-4"><div className="text-[12px] text-ink-3">{t("lp.win_safe_total")}</div><div className="amount mt-1 text-[1.6rem] text-safe">₹50,967</div></div>
            <div className="bg-card px-5 py-4"><div className="text-[12px] text-ink-3">{t("lp.win_tax")}</div><div className="amount mt-1 text-[1.6rem]">₹2,697</div></div>
          </div>
          <div className="px-5 pb-2 pt-4 text-[13px] font-semibold">{t("lp.win_title")}</div>
          <ul className="divide-y divide-line">
            {rows.map((r, i) => (
              <li key={i} className="flex items-center gap-3 px-5 py-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-ground text-ink-2"><r.Icon className="size-4" strokeWidth={1.75} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">{r.a}</span>
                  {r.m && <span className="mono block truncate text-[12px] text-ink-3">{r.m}</span>}
                </span>
                <span className={`amount hidden text-[14px] sm:block ${r.risk ? "text-risk" : ""}`}>{r.b}</span>
                <span className="hidden md:block">{r.chip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Chrome>
  );
}

/** Section 3, the app-frame: the bill list beside the open bill, one window across the wrap. */
export async function BillsWindow() {
  const t = await getTranslations();
  const list = [
    { n: "Deccan Paints & Hardware", no: "DPH/26/772", v: "₹63,720", tone: "risk" as const, s: t("credit.risk"), on: true },
    { n: "Shree Cement Distributors", no: "SCD/1184", v: "₹75,520", tone: "safe" as const, s: t("credit.safe") },
    { n: "Ravi Constructions", no: "MH/26-27/0413", v: "₹1,13,280", tone: "blue" as const, s: t("lp.win_eway"), sale: true },
    { n: "Kaveri Steel Traders", no: "KST-2291", v: "₹1,04,430", tone: "safe" as const, s: t("credit.safe") },
    { n: "Nandi Agro Suppliers", no: "NAS/0917", v: "₹11,800", tone: "ink" as const, s: t("credit.unchecked") },
    { n: "Raj Hardware Wholesale", no: "RHW/3321", v: "₹18,408", tone: "risk" as const, s: t("credit.risk") },
  ];
  return (
    <Chrome title={t("app.bills")}>
      <div className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="border-line md:border-r">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3 text-[14px] text-ink-3"><Search className="size-4" />{t("lp.app_search")}</div>
          <ul className="divide-y divide-line">
            {list.map((r) => (
              <li key={r.no} className={`flex items-center gap-3 px-4 py-3 ${r.on ? "bg-blue-soft/60" : ""}`}>
                <span className={`grid size-8 shrink-0 place-items-center rounded-md ${r.sale ? "bg-blue-soft text-blue" : "bg-ground text-ink-2"}`}>{r.sale ? <ArrowUpRight className="size-4" /> : <ArrowDownLeft className="size-4" />}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium">{r.n}</span><span className="mono block text-[12px] text-ink-3">{r.no}</span></span>
                <span className="flex flex-col items-end gap-1"><span className="amount text-[14px]">{r.v}</span><Chip tone={r.tone}>{r.s}</Chip></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="hidden p-6 md:block">
          <div className="flex items-start justify-between gap-4">
            <div><span className="rounded bg-ground-2 px-2 py-0.5 text-[12px] font-medium text-ink-2">{t("app.kind_purchase")}</span><div className="mt-2 text-[1.35rem] font-medium tracking-[-0.02em]">Deccan Paints & Hardware</div><div className="mono text-[13px] text-ink-3">DPH/26/772 · 07-11-2026 · 29AACFD4410M1ZQ</div></div>
            <div className="text-right"><div className="text-[12px] text-ink-3">{t("app.total")}</div><div className="amount text-[1.8rem]">₹63,720</div></div>
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-4 border-y border-line py-4 text-[14px]">
            {[[t("app.taxable"), "₹54,000"], ["IGST", "₹9,720"], ["CGST + SGST", "₹0"]].map(([k, v]) => <div key={k}><dt className="text-[12px] text-ink-3">{k}</dt><dd className="amount mt-1 text-[1rem]">{v}</dd></div>)}
          </dl>
          <div className="mt-4 flex gap-3 rounded-md bg-risk-soft p-4 text-[14px] leading-snug text-ink">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-risk" />
            <div><div className="font-medium text-risk">{t("lp.app_problem")}</div>{t("lp.app_issue")}</div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-line p-4">
            <div><div className="text-[12px] text-ink-3">{t("credit.amount")}</div><div className="amount text-[1.4rem] text-risk">₹9,720</div></div>
            <div className="flex gap-2"><span className="inline-flex min-h-10 items-center rounded border border-line-strong px-3 text-[14px] font-medium">{t("lp.app_keep")}</span><span className="inline-flex min-h-10 items-center rounded bg-blue px-3 text-[14px] font-medium text-white">{t("lp.app_ask")}</span></div>
          </div>
        </div>
      </div>
    </Chrome>
  );
}

/** How, step 2: the Credit Guard check. */
export async function CreditWindow() {
  const t = await getTranslations();
  const rows: [string, string, string, "safe" | "risk" | "ink"][] = [
    ["Shree Cement Distributors", "SCD/1184", "₹11,520", "safe"], ["Kaveri Steel Traders", "KST-2291", "₹15,930", "safe"],
    ["Deccan Paints & Hardware", "DPH/26/772", "₹9,720", "risk"], ["Raj Hardware Wholesale", "RHW/3321", "₹2,808", "risk"], ["Nandi Agro Suppliers", "NAS/0917", "₹1,800", "ink"],
  ];
  const label = { safe: t("credit.safe"), risk: t("credit.risk"), ink: t("credit.unchecked") };
  return (
    <Chrome title={t("credit.panel")} className="w-full">
      <ul className="divide-y divide-line">
        {rows.map(([n, no, v, s]) => (
          <li key={no} className="flex items-center gap-3 px-5 py-3">
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium">{n}</span><span className="mono text-[12px] text-ink-3">{no}</span></span>
            <span className={`amount text-[15px] ${s === "risk" ? "text-risk" : ""}`}>{v}</span>
            <Chip tone={s}>{label[s]}</Chip>
          </li>
        ))}
      </ul>
      <div className="flex items-end justify-between gap-3 border-t border-line bg-risk-soft/60 px-5 py-4">
        <div><div className="text-[12px] text-ink-2">{t("credit.risk")}</div><div className="amount text-[1.8rem] text-risk">₹12,528</div></div>
        <span className="inline-flex min-h-10 items-center rounded bg-ink px-3 text-[14px] font-medium text-band-ink">{t("credit.remind")}</span>
      </div>
    </Chrome>
  );
}

/** How, step 3: the return with the PIN gate. */
export async function ReturnWindow() {
  const t = await getTranslations();
  return (
    <Chrome title={`GSTR-3B · ${t("ret.draft")}`} className="w-full">
      <ul className="divide-y divide-line">
        {[[t("ret.sales"), "₹3,02,300", ""], [t("ret.collected"), "₹53,664", ""], [t("ret.credit"), "₹50,967", "text-safe"], [t("ret.waiting"), "₹14,292", "text-risk"]].map(([k, v, c]) => (
          <li key={k} className="flex items-center justify-between px-5 py-3 text-[14px]"><span className="text-ink-2">{k}</span><span className={`amount text-[1.1rem] ${c}`}>{v}</span></li>
        ))}
      </ul>
      <div className="flex items-center justify-between bg-ink px-5 py-4 text-band-ink"><span className="font-medium">{t("ret.cash")}</span><span className="amount text-[1.8rem]">₹2,697</span></div>
      <div className="flex items-center gap-3 px-5 py-4">
        <div className="flex gap-1.5">{[0, 1, 2, 3].map((i) => <span key={i} className="grid size-10 place-items-center rounded border border-line-strong text-[1.2rem]">•</span>)}</div>
        <span className="ml-auto inline-flex min-h-10 items-center gap-2 rounded bg-safe px-4 text-[14px] font-medium text-white"><Lock className="size-4" />{t("ret.approve")}</span>
      </div>
    </Chrome>
  );
}

/** How, step 1: the bill arriving on WhatsApp (the one place WhatsApp is drawn, besides the hero card). */
export async function SendWindow() {
  const t = await getTranslations();
  return (
    <div className="w-full overflow-hidden rounded-lg bg-[#efeae2] shadow-[var(--shadow-lg)] ring-1 ring-black/10">
      <div className="flex items-center gap-2.5 bg-wa-deep px-4 py-3 text-white">
        <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-white"><LogoMark size={32} /></span>
        <div className="leading-tight"><div className="text-[14px] font-semibold">{t("phone.name")}</div><div className="text-[12px] text-white/75">{t("phone.status")}</div></div>
      </div>
      <div className="space-y-2 p-4 text-[14px] leading-snug">
        <div className="ml-auto w-fit rounded-lg bg-[var(--wa-out)] p-1.5">
          <div className="h-28 w-44 rounded bg-white p-3 shadow-sm"><div className="text-[10px] font-bold">TAX INVOICE</div><div className="text-[9px] text-ink-3">Shree Cement Distributors</div><div className="mt-2 space-y-1">{[80, 60, 70, 45].map((w) => <div key={w} className="h-1 rounded bg-ink/15" style={{ width: `${w}%` }} />)}</div><div className="mt-2 text-right text-[10px] font-semibold">₹75,520</div></div>
        </div>
        <div className="w-fit max-w-[85%] rounded-lg bg-white px-3 py-2">{t("phone.reading")}</div>
        <div className="w-fit max-w-[90%] overflow-hidden rounded-lg bg-white">
          <div className="px-3 py-2"><div className="font-semibold">{t("phone.card_title")}</div><div className="text-ink-2">{t("phone.card_from")}</div><div className="mono text-[12px] text-ink-3">{t("phone.card_no")}</div><div className="mt-1 font-semibold">{t("phone.card_amount")}</div></div>
          <div className="grid grid-cols-2 border-t border-black/5 text-center text-[13px] font-semibold text-[#027eb5]"><span className="py-2">{t("phone.yes")}</span><span className="border-l border-black/5 py-2">{t("phone.fix")}</span></div>
        </div>
      </div>
    </div>
  );
}

export { SimBadge };
