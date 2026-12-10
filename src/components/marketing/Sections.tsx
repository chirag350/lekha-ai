import Link from "next/link";
import QRCode from "qrcode";
import { getTranslations } from "next-intl/server";
import { ArrowRight, BadgeCheck, BookOpenCheck, Calculator, Camera, Check, CheckCheck, Compass, FileSpreadsheet, FileWarning, FlaskConical, Globe, KeyRound, ListChecks, Lock, Mail, Mic, Plus, ScanSearch, ScanText, ShieldCheck, Smartphone, Truck, UserCheck, Wifi, WifiOff } from "lucide-react";
import { Chip, LogoMark, SimBadge, TelegramIcon, WhatsAppIcon, Wordmark } from "@/components/brand";
import { TryChat } from "./TryChat";
import { RoleCards } from "@/components/RoleCards";
import { channelLinks, whatsappOn } from "@/lib/links";
import { Bangs } from "./Bangs";
import { Reveal } from "./Reveal";

export async function TryIt() {
  const t = await getTranslations("try");
  const steps = [
    { k: "s1", Icon: Camera, tilt: "-rotate-3" },
    { k: "s2", Icon: ScanSearch, tilt: "rotate-2" },
    { k: "s3", Icon: BadgeCheck, tilt: "-rotate-2" },
  ] as const;
  return (
    // The loudest section on the page, on purpose: the chat is the product. Highlighter yellow, sticker shadows.
    <section id="try" className="relative overflow-hidden bg-mark py-20 text-ink sm:py-28" aria-labelledby="try-title">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(var(--ink)_1.2px,transparent_1.2px)] [background-size:22px_22px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <span className="inline-flex -rotate-2 items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-[0.9rem] font-semibold text-mark">{t("badge")}</span>
          <h2 id="try-title" className="display mt-5 text-[clamp(2.7rem,5.6vw,4.6rem)]">{t("title")}<Bangs className="ml-2" tone="ink" /></h2>
          <p className="mt-5 max-w-md text-[1.15rem] leading-relaxed text-ink/80">{t("sub")}</p>
          <Reveal as="ol" className="relative mt-9 space-y-4">
            <span aria-hidden="true" className="absolute bottom-8 left-7 top-8 border-l-2 border-dashed border-ink/30" />
            {steps.map(({ k, Icon, tilt }, i) => (
              <li key={k} style={{ "--i": i } as React.CSSProperties} className="rv relative flex items-center gap-4">
                <span className={`grid size-14 shrink-0 place-items-center rounded-2xl bg-ink text-mark shadow-[3px_3px_0_rgb(17_21_18/0.25)] ${tilt}`}><Icon className="size-6" strokeWidth={2} /></span>
                <span className="leading-tight">
                  <span className="block text-[1.25rem] font-semibold tracking-[-0.02em]">{t(k)}</span>
                  <span className="mt-0.5 block text-[0.98rem] text-ink/70">{t(`${k}d`)}</span>
                </span>
              </li>
            ))}
          </Reveal>
        </div>
        <div className="relative lg:col-span-7">
          <span className="absolute -top-4 left-6 z-10 inline-flex -rotate-3 items-center gap-2 rounded-full bg-risk px-3.5 py-1.5 text-[0.88rem] font-bold text-white shadow-[3px_3px_0_var(--ink)] ring-2 ring-ink">
            <span className="live-dot size-2 rounded-full bg-white" />{t("live")}
          </span>
          <div className="overflow-hidden rounded-[26px] bg-card shadow-[10px_10px_0_var(--ink)] ring-2 ring-ink"><TryChat variant="panel" /></div>
        </div>
      </div>
    </section>
  );
}

export async function Stack() {
  const t = await getTranslations();
  const agents = ["Router", "Reader", "Verifier", "Intake", "Credit Guard", "Truck Shield", "Return", "Compliance Rules", "Notice Triage", "Compliance Inbox"];
  const chip = "rounded-full px-2.5 py-1 text-[0.8rem] font-medium";
  // What we built ourselves, each with the small piece of real screen that proves it.
  const facts: { k: string; Icon: typeof ScanSearch; proof: React.ReactNode }[] = [
    { k: "f1", Icon: ScanSearch, proof: (
      <div className="space-y-1.5 text-[0.85rem]">
        {[t("agents.reader"), t("agents.verifier")].map((n) => <div key={n} className="flex items-center justify-between gap-3"><span className="text-ink-2">{n}</span><span className="amount text-[1rem]">₹75,520</span></div>)}
        <Chip tone="safe">{t("stack.v_match")}</Chip>
      </div>) },
    { k: "f2", Icon: Calculator, proof: <p className="mono text-[0.85rem] text-ink-2">₹64,000 × 18% = <span className="font-semibold text-ink">₹11,520</span></p> },
    { k: "f3", Icon: BookOpenCheck, proof: <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-soft px-2 py-1 text-[0.8rem] text-blue"><BookOpenCheck className="size-3.5" strokeWidth={1.75} />CGST s.16(4)</span> },
    { k: "f4", Icon: WifiOff, proof: (
      <div className="flex flex-wrap items-center gap-1.5 text-[0.8rem] font-medium">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft px-2.5 py-1 text-amber"><WifiOff className="size-3.5" />{t("stack.v_wait")}</span>
        <ArrowRight className="size-3.5 text-ink-3" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-soft px-2.5 py-1 text-safe"><Wifi className="size-3.5" />{t("stack.v_sent")}</span>
      </div>) },
    { k: "f5", Icon: KeyRound, proof: (
      <div className="flex items-center gap-3">
        <span className="flex gap-1.5" aria-hidden="true">{[0, 1, 2, 3].map((i) => <span key={i} className="size-2.5 rounded-full bg-ink" />)}</span>
        <span className="inline-flex items-center gap-1 text-[0.82rem] font-medium text-safe"><Check className="size-3.5" strokeWidth={2.5} />{t("app.approved")}</span>
      </div>) },
    { k: "f6", Icon: FlaskConical, proof: <div className="flex flex-wrap items-center gap-2"><SimBadge /><span className="mono text-[0.75rem] text-ink-3">SIM-EWB-DEMO000413</span></div> },
  ];
  return (
    <section id="stack" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 sm:pb-32" aria-labelledby="stack-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="stack-title" className="display max-w-2xl text-[clamp(2.2rem,4.6vw,3.6rem)]">{t("stack.title")}</h2>
        <p className="max-w-md text-[1.05rem] text-ink-2">{t("stack.sub")}</p>
      </div>

      <p className="mt-10 inline-flex items-center gap-2 rounded-full bg-ground-2 px-3 py-1 text-[0.88rem] font-semibold text-ink-2">{t("stack.partners")}</p>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <article className="flex flex-col rounded-[24px] bg-band p-6 text-band-ink sm:p-7">
          <span className="inline-flex h-12 w-fit items-center rounded-xl bg-white px-3"><img src="/logos/lyzr.webp" alt="Lyzr" className="h-7 w-auto" /></span>
          <h3 className="mt-6 text-[1.6rem] font-semibold leading-tight text-mark">{t("stack.lyzr_t")}</h3>
          <p className="mt-2 text-band-ink/75">{t("stack.lyzr_d")}</p>
          <ul className="mt-6 flex flex-wrap gap-1.5">{agents.map((a) => <li key={a} className={`${chip} bg-white/12 text-band-ink`}>{a}</li>)}</ul>
        </article>
        <article className="flex flex-col rounded-[24px] bg-mark p-6 text-ink sm:p-7">
          <span className="inline-flex items-center gap-2.5 text-[1.6rem] font-semibold tracking-[-0.03em]"><img src="/logos/sarvam.svg" alt="" aria-hidden="true" className="size-8" />Sarvam AI</span>
          <h3 className="mt-6 text-[1.6rem] font-semibold leading-tight">{t("stack.sarvam_t")}</h3>
          <p className="mt-2 text-ink/75">{t("stack.sarvam_d")}</p>
          <ul className="mt-6 flex flex-wrap gap-1.5">
            {["Saaras v4", "Bulbul v4"].map((m) => <li key={m} className={`${chip} bg-ink text-mark`}>{m}</li>)}
            {[["en", "English"], ["hi", "हिन्दी"], ["kn", "ಕನ್ನಡ"]].map(([l, n]) => <li key={l} lang={l} className={`${chip} bg-white/60`}>{n}</li>)}
          </ul>
        </article>
        <article className="flex flex-col rounded-[24px] bg-card p-6 ring-1 ring-line sm:p-7">
          <span className="flex items-center gap-2.5 whitespace-nowrap text-[clamp(1.3rem,5.4vw,1.6rem)] font-semibold tracking-[-0.03em]"><span className="flex shrink-0 -space-x-2"><WhatsAppIcon className="size-7 rounded-full bg-card text-wa ring-2 ring-card" /><TelegramIcon className="size-7 rounded-full bg-card text-[#229ed9] ring-2 ring-card" /></span>{t("stack.wa")}</span>
          <h3 className="mt-6 text-[1.6rem] font-semibold leading-tight">{t("stack.wa_t")}</h3>
          <p className="mt-2 text-ink-2">{t("stack.wa_d")}</p>
          <ul className="mt-6 flex flex-wrap gap-1.5">
            {whatsappOn
              ? <li className={`${chip} inline-flex items-center gap-1.5 bg-safe-soft text-wa`}><WhatsAppIcon className="size-3.5" />Cloud API</li>
              : <li><button type="button" popoverTarget="wa-why" className={`${chip} inline-flex items-center gap-1.5 bg-safe-soft text-wa hover:ring-1 hover:ring-wa`}><WhatsAppIcon className="size-3.5" />Cloud API · {t("stack.wa_off")}</button></li>}
            <li className={`${chip} inline-flex items-center gap-1.5 bg-blue-soft text-[#1c7fb0]`}><img src="/logos/telegram.svg" alt="" aria-hidden="true" className="size-3.5" />Telegram Bot API</li>
            <li className={`${chip} inline-flex items-center gap-1.5 bg-ground-2 text-ink-2`}><Globe className="size-3.5" />Web</li>
          </ul>
        </article>
      </div>

      <div aria-hidden="true" className="my-5 flex justify-center"><span className="grid size-11 place-items-center rounded-full bg-ink text-mark"><Plus className="size-5" strokeWidth={2.5} /></span></div>

      {/* Our own part, boxed and loud: the layer that decides money. */}
      <div className="rounded-[28px] bg-card p-5 shadow-[8px_8px_0_var(--mark)] ring-2 ring-ink sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <span className="inline-flex -rotate-2 items-center gap-2 rounded-full bg-mark px-3 py-1 text-[0.88rem] font-bold ring-2 ring-ink"><LogoMark size={18} />{t("stack.ours")}</span>
            <h3 className="display mt-4 text-[clamp(1.9rem,3.4vw,2.6rem)]">{t("stack.ours_t")}</h3>
          </div>
          <p className="max-w-md text-[1.02rem] text-ink-2">{t("stack.ours_d")}</p>
        </div>
        <Reveal as="ul" threshold={0.15} className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map(({ k, Icon, proof }, i) => (
            <li key={k} style={{ "--i": i * 0.5 } as React.CSSProperties} className="rv lift flex flex-col rounded-2xl bg-ground p-5 ring-1 ring-line">
              <span className="grid size-11 place-items-center rounded-xl bg-ink text-mark"><Icon className="size-5" strokeWidth={1.9} /></span>
              <h4 className="mt-4 text-[1.08rem] font-semibold leading-snug">{t(`stack.${k}`)}</h4>
              <p className="mt-1 text-[0.95rem] leading-snug text-ink-2">{t(`stack.${k}d`)}</p>
              <div className="mt-auto pt-4"><div className="rounded-xl bg-card p-3 ring-1 ring-line">{proof}</div></div>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export async function Agents() {
  const t = await getTranslations("agents");
  const trace = [
    { k: "router", Icon: Compass, ev: t("ev_router") },
    { k: "reader", Icon: Camera, ev: "SCD/1184 · ₹75,520" },
    { k: "verifier", Icon: ListChecks, ev: t("ev_verifier") },
    { k: "intake", Icon: ScanText, ev: "18% · ₹11,520" },
    { k: "guard", Icon: ShieldCheck, ev: t("ev_guard") },
    { k: "shield", Icon: Truck, ev: "> ₹50,000 · 180 km" },
    { k: "return", Icon: FileSpreadsheet, ev: t("ev_return") },
    { k: "rules", Icon: BookOpenCheck, ev: "GST · FSSAI · PF" },
    { k: "notice", Icon: FileWarning, ev: t("ev_notice") },
    { k: "inbox", Icon: Mail, ev: "hi@lekhaai.xyz" },
  ] as const;
  return (
    <section id="agents" className="band py-24 sm:py-32" aria-labelledby="agents-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="agents-title" className="display text-[clamp(2.4rem,5vw,4.2rem)] lg:col-span-7">
            {t("title").split(/(?<=[.।])\s+/).map((line, i) => <span key={line} className={`block ${i === 1 ? "text-mark" : ""}`}>{line}</span>)}
          </h2>
          <div className="lg:col-span-5">
            <p className="text-[1.15rem] leading-relaxed text-band-ink/85">{t("sub")}</p>
            <span className="mt-4 inline-flex h-10 items-center rounded-xl bg-white px-3"><img src="/logos/lyzr.webp" alt="Lyzr" className="h-6 w-auto" /></span>
          </div>
        </div>

        <p className="mt-12 inline-flex items-center gap-2 text-[0.95rem] font-medium text-band-ink/80"><ArrowRight className="size-4 text-mark" />{t("path")}</p>
        {/* One bill's trail through the agents, the way the audit log records it. The highlight walks it in order. */}
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {trace.map(({ k, Icon, ev }, i) => (
            // Phones: a compact row (icon left). Wider: a card (icon on top, step number at the right).
            <li key={k} style={{ "--i": i } as React.CSSProperties} className="agent-flow grid grid-cols-[3rem_1fr] items-start gap-x-4 rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/12 sm:flex sm:flex-col sm:p-5">
              <div className="row-span-3 flex items-center justify-between sm:w-full">
                <span className="agent-ic grid size-12 place-items-center rounded-xl bg-white/10 text-mark"><Icon className="size-6" strokeWidth={1.9} /></span>
                <span className="mono hidden text-[0.85rem] font-medium text-band-ink/55 sm:inline">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="text-[1.2rem] font-semibold tracking-[-0.02em] text-white sm:mt-4 sm:text-[1.3rem]"><span className="mono mr-2 text-[0.8rem] font-medium text-band-ink/55 sm:hidden">{String(i + 1).padStart(2, "0")}</span>{t(k)}</h3>
              <p className="mt-0.5 text-[0.98rem] text-band-ink/80 sm:mt-1 sm:text-[1rem]">{t(`${k}d`)}</p>
              <span className="mono mt-2.5 w-fit whitespace-nowrap rounded-md bg-black/35 px-2 py-1 text-[0.78rem] text-mark sm:mt-4">{ev}</span>
            </li>
          ))}
        </ol>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl bg-mark p-5 text-ink sm:p-6">
          <span className="grid size-14 place-items-center rounded-2xl bg-ink text-mark"><UserCheck className="size-7" strokeWidth={2} /></span>
          <div className="min-w-0 flex-1">
            <div className="text-[1.5rem] font-semibold tracking-[-0.02em]">{t("you")}</div>
            <div className="text-[1.02rem] text-ink/75">{t("youd")}</div>
          </div>
          <span className="inline-flex items-center gap-3 rounded-full bg-ink px-4 py-2 text-[0.9rem] font-medium text-band-ink">
            <span className="flex gap-1" aria-hidden="true">{[0, 1, 2, 3].map((d) => <span key={d} className="size-2 rounded-full bg-mark" />)}</span>
            <Lock className="size-4" strokeWidth={1.75} />{t("pin_log")}
          </span>
        </div>
      </div>
    </section>
  );
}

export async function WhereAndBharat() {
  const t = await getTranslations();
  const b = [
    { k: "b1", Icon: Mic }, { k: "b2", Icon: Smartphone }, { k: "b3", Icon: Wifi }, { k: "b4", Icon: ShieldCheck },
  ] as const;
  const where = [
    { k: "wa", icon: <WhatsAppIcon className="size-5 text-wa" /> },
    { k: "tg", icon: <TelegramIcon className="size-5 text-[#229ed9]" /> },
    { k: "web", icon: <Globe className="size-5 text-ink" strokeWidth={1.75} /> },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
      <h2 className="display max-w-2xl text-[clamp(2.2rem,4.6vw,3.6rem)]">{t("bharat.title")}</h2>
      <dl className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {b.map(({ k, Icon }) => (
          <div key={k}>
            <dt className="flex flex-col gap-4 font-semibold"><Icon className="size-6 text-ink" strokeWidth={1.6} />{t(`bharat.${k}`)}</dt>
            <dd className="mt-1.5 text-ink-2">{t(`bharat.${k}d`)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-14 flex flex-col gap-4 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
        <p className="font-medium">{t("where.title")}</p>
        <ul className="flex flex-wrap gap-2">
          {where.map(({ k, icon }) => (
            <li key={k} title={t(`where.${k}d`)} className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-[0.95rem] font-medium ring-1 ring-line">
              {icon}{t(`where.${k}`)}{k === "wa" && !whatsappOn && <span className="rounded-full bg-mark px-2 py-0.5 text-[0.75rem] font-semibold">{t("where.soon")}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function Roles() {
  const t = await getTranslations("roles");
  return (
    <section id="roles" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 sm:pb-32" aria-labelledby="roles-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="roles-title" className="display text-[clamp(2.2rem,4.6vw,3.6rem)]">{t("title")}</h2>
        <p className="text-[1.05rem] text-ink-2">{t("sub")}</p>
      </div>
      <div className="mt-10"><RoleCards /></div>
    </section>
  );
}

export async function Accountants() {
  const t = await getTranslations("acc");
  return (
    <section id="accountants" className="border-y border-line bg-card py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <h2 className="display text-[clamp(2.2rem,4.8vw,3.8rem)]">{t("title")}</h2>
          <p className="mt-5 max-w-lg text-[1.2rem] leading-relaxed text-ink-2">{t("sub")}</p>
          <Link href="/login?as=accountant" className="press mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-band px-5 text-[1.05rem] font-medium text-band-ink hover:bg-band-2">{t("cta")}<ArrowRight className="size-4" /></Link>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-[24px] bg-ground p-5 ring-1 ring-line sm:p-7">
            <h3 className="text-[1.05rem] font-medium text-ink-2">{t("earn_title")}</h3>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {(["earn1", "earn2"] as const).map((k) => (
                <div key={k} className="flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-line">
                  <dd className="amount order-first text-[3.2rem] text-safe">{t(k)}</dd>
                  <dt className="text-[1.02rem] leading-snug text-ink-2">{t(`${k}d`)}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export async function Pricing() {
  const t = await getTranslations("pricing");
  const plans = [
    { k: "owner", price: t("owner_price"), per: "", sub: t("owner_sub"), d: t("owner_d"), items: [t("owner_f1"), t("owner_f2"), t("owner_f3")], cta: t("start"), href: "/try", hi: false },
    { k: "plus", price: t("plus_price"), per: t("plus_per"), sub: t("plus_sub"), d: t("plus_d"), items: [t("plus_f1"), t("plus_f2"), t("plus_f3")], cta: t("plus_cta"), href: "/demo", hi: true },
    { k: "acc", price: t("acc_price"), per: t("acc_per"), sub: t("acc_sub"), d: t("acc_d"), items: [t("acc_f1"), t("acc_f2"), t("acc_f3")], cta: t("acc_cta"), href: "/demo?as=accountant", hi: false },
  ];
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32" aria-labelledby="pricing-title">
      <h2 id="pricing-title" className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">{t("title")}</h2>
      <p className="mt-4 max-w-xl text-[1rem] leading-snug text-ink-3">{t("note")}</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div key={p.k} className={`flex flex-col rounded-[24px] p-7 sm:p-8 ${p.hi ? "band" : "bg-card ring-1 ring-line"}`}>
            <h3 className={`text-[1.05rem] font-medium ${p.hi ? "text-band-ink/80" : "text-ink-2"}`}>{t(p.k)}</h3>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2">
              <span className={`amount whitespace-nowrap text-[clamp(2.3rem,4vw,2.9rem)] ${p.hi ? "text-mark" : ""}`}>{p.price}</span>
              {p.per && <span className={p.hi ? "text-band-ink/70" : "text-ink-3"}>{p.per}</span>}
            </div>
            <p className={`mt-1.5 text-[0.88rem] font-medium ${p.hi ? "text-mark/90" : "text-ink-3"}`}>{p.sub}</p>
            <p className={`mt-4 text-[1rem] ${p.hi ? "text-band-ink/85" : "text-ink-2"}`}>{p.d}</p>
            <ul className={`mt-5 flex-1 space-y-2.5 border-t pt-5 text-[0.95rem] ${p.hi ? "border-white/15 text-band-ink/90" : "border-line text-ink-2"}`}>
              {p.items.map((it) => (
                <li key={it} className="flex items-start gap-2.5">
                  <Check className={`mt-0.5 size-4 shrink-0 ${p.hi ? "text-mark" : "text-safe"}`} strokeWidth={2.5} />
                  <span>{it}</span>
                </li>
              ))}
            </ul>
            <a href={p.href} className={`press mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 font-semibold ${p.hi ? "bg-mark text-ink hover:bg-mark-soft" : "bg-ground text-ink ring-1 ring-line-strong hover:bg-ground-2"}`}>
              {p.cta}<ArrowRight className="size-4" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

export async function FinalCta() {
  const t = await getTranslations();
  const links = channelLinks("Hi");
  const target = links.whatsapp ?? links.telegram;
  const qr = target ? await QRCode.toString(target, { type: "svg", margin: 0, color: { dark: "#111512", light: "#0000" } }) : null;
  return (
    <section className="band overflow-hidden py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="display text-[clamp(2.6rem,6.4vw,5rem)]">
            {t("final.title")}
          </h2>
          <p className="mt-5 text-[1.3rem] text-band-ink/80">{t("final.sub")}</p>
          <div className="mt-9 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
            {links.whatsapp
              ? <a href={links.whatsapp} className="press inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-wa px-6 text-[1.05rem] font-medium text-white hover:bg-wa-deep"><WhatsAppIcon className="size-5" />{t("hero.wa_cta")}</a>
              : <button type="button" popoverTarget="wa-why" className="press inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-white/25 px-5 font-medium hover:border-white/60"><WhatsAppIcon className="size-5 text-[#4fd08a]" />{t("final.wa_soon")}</button>}
            {links.telegram && <a href={links.telegram} className={links.whatsapp
              ? "press inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-5 font-medium hover:border-white/60"
              : "press inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-tg px-6 text-[1.05rem] font-medium text-white hover:bg-tg-deep"}><TelegramIcon className="size-5" />{links.whatsapp ? "Telegram" : t("hero.cta")}</a>}
            <a href="#try" className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-5 font-medium hover:border-white/60">{t("final.web")}</a>
            <a href="#roles" className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-5 font-medium hover:border-white/60">{t("final.demo")}<ArrowRight className="size-4" /></a>
          </div>
        </div>
        <div className="lg:col-span-4">
          {qr ? (
            // The counter standee itself: band on top, the QR below — what every shop already has next to the till.
            // The "Hi" bubble is the message scanning sends.
            <div className="relative mx-auto w-64 rotate-[2deg]">
              <span className="bob absolute -right-10 -top-12 z-10 inline-flex rotate-[8deg] items-end gap-2 rounded-[18px] rounded-br-[4px] bg-[var(--wa-out)] px-4 py-2 text-ink shadow-[4px_4px_0_var(--ink)] ring-2 ring-ink">
                <span className="text-[2rem] font-bold leading-none tracking-[-0.03em]">{t("final.hi")}!</span><span className="wave-hand text-[1.7rem] leading-none" aria-hidden="true">👋</span>
                <CheckCheck className="mb-0.5 size-4 text-[#34b7f1]" strokeWidth={2.5} />
              </span>
              <div className="overflow-hidden rounded-[22px] bg-card text-ink shadow-[var(--shadow-lg)]">
                <div className="flex items-center gap-2 bg-mark px-4 py-3 text-ink"><LogoMark size={24} /><span className="font-semibold">Lekha.ai</span></div>
                <div className="p-6"><div className="aspect-square" dangerouslySetInnerHTML={{ __html: qr }} /></div>
                {(() => { const [scan, hi] = t("final.standee").split(/(?<=[.,])\s+/); return (
                  <p className="border-t-2 border-ink bg-mark px-4 pb-4 pt-3 text-center">
                    <span className="block text-[1rem] font-semibold text-ink/75">{scan}</span>
                    <span className="display block whitespace-nowrap text-[2.6rem]">{hi}<Bangs className="ml-1 h-[1.05em]" tone="ink" /></span>
                  </p>); })()}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-sm overflow-hidden rounded-2xl bg-card text-ink shadow-[var(--shadow-lg)]">
              <div className="flex items-center justify-between gap-3 bg-mark px-5 py-3 text-ink">
                <span className="font-medium">{t("final.slip_title")}</span>
                <span className="text-[0.8rem] text-ink/70">{t("final.slip_demo")}</span>
              </div>
              <dl className="divide-y divide-line px-5">
                {[[t("final.slip1"), "20"], [t("final.slip2"), "6"], [t("final.slip3"), "₹12,528"], [t("final.slip4"), t("final.slip4v")]].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 py-3"><dt className="text-ink-2">{k}</dt><dd className="tnum text-right font-semibold">{v}</dd></div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export async function Footer() {
  const t = await getTranslations();
  const col = "space-y-2.5 text-[0.95rem]";
  const link = "draw text-band-ink/75 hover:text-white";
  const team = [["Arnav Singh", "bg-mark text-ink"], ["Chirag Lamba", "bg-safe-soft text-safe"], ["Aarav Srivastava", "bg-blue-soft text-blue"], ["Neerav Takkar", "bg-risk-soft text-risk"]];
  return (
    <footer className="band relative overflow-hidden border-t border-white/10 pt-16 sm:pt-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Wordmark light className="[&_rect]:fill-band-2" />
          <p className="mt-4 max-w-xs text-[1.15rem] leading-snug text-band-ink/80">{t("footer.tagline")}</p>
          <a href="#try" className="press mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-mark px-5 font-semibold text-ink">{t("nav.try")}<ArrowRight className="size-4" /></a>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-8">
          <div>
            <h2 className="text-[0.9rem] font-semibold text-mark">{t("footer.c_product")}</h2>
            <ul className={`mt-4 ${col}`}>
              <li><a href="#try" className={link}>{t("nav.try")}</a></li>
              <li><a href="#features" className={link}>{t("nav.features")}</a></li>
              <li><a href="#agents" className={link}>{t("stack.lyzr_t")}</a></li>
              <li><a href="#pricing" className={link}>{t("nav.pricing")}</a></li>
              <li><a href="#accountants" className={link}>{t("nav.accountants")}</a></li>
            </ul>
          </div>
          <div>
            <h2 className="text-[0.9rem] font-semibold text-mark">{t("footer.c_demos")}</h2>
            <ul className={`mt-4 ${col}`}>
              <li><a href="/demo" className={link}>{t("roles.owner")}</a></li>
              <li><a href="/demo?as=accountant" className={link}>{t("roles.acc")}</a></li>
              <li><a href="/demo?as=janai" className={link}>{t("roles.janai")}</a></li>
              <li><a href="/story" className={link}>{t("nav.story")}</a></li>
              <li><Link href="/t/demo" className={link}>{t("footer.driver")}</Link></li>
              <li><Link href="/mock-portal" className={link}>{t("footer.mock")}</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-[0.9rem] font-semibold text-mark">{t("footer.c_built")}</h2>
            {/* Logos on white chips so the dark marks stay visible on the ink footer. */}
            <ul className="mt-4 flex flex-wrap items-start gap-2 whitespace-nowrap text-[0.9rem] font-medium text-ink sm:flex-col">
              <li className="inline-flex h-9 items-center rounded-lg bg-white px-2.5"><img src="/logos/lyzr.webp" alt="Lyzr" className="h-5 w-auto" /></li>
              <li className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-2.5"><img src="/logos/sarvam.svg" alt="" className="size-5" />Sarvam AI</li>
              <li className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-2.5"><WhatsAppIcon className="size-5 text-wa" />WhatsApp Cloud API</li>
              <li className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-2.5"><TelegramIcon className="size-5 text-[#229ed9]" />Telegram</li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-[0.9rem] font-semibold text-mark">{t("footer.c_team")}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-[0.95rem] sm:grid-cols-1">
              {team.map(([n, tone]) => (
                <li key={n} className="flex items-center gap-2.5 text-band-ink/85">
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[0.72rem] font-bold ${tone}`}>{n.split(" ").map((w) => w[0]).join("")}</span>{n}
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
      <div className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-[0.88rem] text-band-ink/60 md:flex-row md:justify-between md:gap-8">
          <p>{t("footer.made")}</p>
          <p className="max-w-xl md:text-right">{t("footer.sim")}</p>
        </div>
      </div>
      <div aria-hidden="true" className="pointer-events-none -mb-[0.18em] select-none text-center text-[clamp(5rem,21vw,19rem)] font-semibold leading-[0.85] tracking-[-0.06em] text-white/[0.06]">Lekha.ai</div>
    </footer>
  );
}
