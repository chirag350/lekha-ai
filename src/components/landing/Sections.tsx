import Link from "next/link";
import QRCode from "qrcode";
import { getTranslations } from "next-intl/server";
import { BookOpenCheck, Briefcase, MailWarning, MessageCircleQuestion, Mic, Sparkles, Store, Truck } from "lucide-react";
import { Chip, SimBadge, TelegramIcon, Wordmark } from "@/components/brand";
import { Chat } from "@/components/chat/Chat";
import { channelLinks } from "@/lib/links";
import { Moment } from "./Moment";
import { ArrowBtn, H2, Section } from "./ui";
import { BillsWindow, CreditWindow, ReturnWindow, SendWindow } from "./Windows";
import { PulseDiagram } from "./PulseDiagram";
import { Countdown } from "./Countdown";
import { Count } from "./Count";

/** Statement: the dealt liquid-type moment on the headline, the deck figures as small exact objects with their source. */
export async function Statement() {
  const t = await getTranslations();
  const figs = [["pain.r1v", "pain.r1"], ["pain.r2v", "pain.r2"], ["pain.r3v", "pain.r3"], ["pain.r4v", "pain.r4"]] as const;
  return (
    <Section id="why" dark>
      <Moment id="liquid-type" opts={{ strength: 1 }} as="div">
        <h2 className="display max-w-[14ch] text-[clamp(3rem,8vw,7rem)] leading-[0.98]">{t("lp.stat_title")}</h2>
      </Moment>
      <p className="mt-8 max-w-[52ch] text-[1.2rem] leading-relaxed text-band-ink/70">{t("lp.stat_sub")}</p>
      <dl className="mt-14 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {figs.map(([v, k]) => (
          <div key={k}>
            <dd className="amount text-[2rem] text-[#ff8f7a]">{t(v)}</dd>
            <dt className="mt-2 max-w-[26ch] text-[1rem] leading-snug text-band-ink/75">{t(k)}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-[14px] text-band-ink/65">{t("lp.stat_src")}</p>
    </Section>
  );
}

/** The app-frame: the product big, its list beside the open item, across the wrap. */
export async function AppFrame() {
  const t = await getTranslations();
  return (
    <Section id="app">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <H2 className="lg:col-span-6">{t("lp.app_title")}</H2>
        <p className="max-w-[46ch] text-[1.1rem] leading-relaxed text-ink-2 lg:col-span-6 lg:col-start-7 lg:pt-2">{t("lp.app_sub")}</p>
      </div>
      <div className="relative mt-12 overflow-hidden rounded-lg p-3 sm:p-8" data-visual style={{ background: "var(--ground-bg)" }}>
        <BillsWindow />
      </div>
    </Section>
  );
}

/** How: the dealt pinned-chapters moment. Three steps beside one frame; at rest a row per step. */
export async function How() {
  const t = await getTranslations();
  const steps = [
    { k: "how1", V: SendWindow }, { k: "how2", V: CreditWindow }, { k: "how3", V: ReturnWindow },
  ] as const;
  return (
    <Moment id="pinned-chapters" className="relative px-4 pb-16 pt-24 sm:px-6 lg:pt-[120px]" aria-labelledby="how-h">
      <div className="mo-pc__grid wrap mx-auto max-w-[1200px]">
        <div className="mo-pc__text">
          <h2 id="how-h" className="display max-w-[14ch] text-[clamp(2.2rem,4.4vw,3.6rem)]"><span id="how" className="absolute -mt-24" />{t("lp.how_title2")}</h2>
          <ol className="mo-pc__steps">
            {steps.map(({ k, V }) => (
              <li key={k} className="mo-pc__step">
                <h3>{t(`lp.${k}`)}</h3>
                <p>{t(`lp.${k}d`)}</p>
                <figure className="mo-pc__visual mo-pc__visual--lit"><div className="w-full max-w-[460px]"><V /></div></figure>
              </li>
            ))}
          </ol>
        </div>
        <div className="mo-pc__visuals frame rounded-lg" />
      </div>
    </Moment>
  );
}

/** Features: 2x2 cards, each a lit panel holding a real fragment cut by its edge. */
export async function Features() {
  const t = await getTranslations();
  const card = "flex flex-col";
  const panel = "relative mt-6 h-[260px] overflow-hidden rounded-md";
  return (
    <Section id="features">
      <H2>{t("lp.feat_title2")}</H2>
      <div className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
        <article className={card}>
          <h3 className="text-[20px] font-medium tracking-[-0.01em]">{t("truck.title")}</h3>
          <p className="mt-2 max-w-[46ch] text-ink-2">{t("truck.sub")}</p>
          <div className={panel} style={{ background: "var(--ground-bg)" }}>
            <div className="absolute left-4 right-4 top-4 sm:left-6 sm:right-[-24px] sm:top-6 overflow-hidden rounded-lg bg-card pr-6 shadow-[var(--shadow)] ring-1 ring-black/10">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-ink px-4 py-2.5 text-[13px] text-band-ink"><span className="inline-flex items-center gap-2"><Truck className="size-4" />{t("truck.panel")} · {t("truck.ewb")}</span><SimBadge /></div>
              <div className="flex flex-wrap items-end gap-x-8 gap-y-3 px-4 py-4">
                <div><div className="text-[12px] text-ink-3">{t("truck.vehicle")}</div><span className="mt-1 inline-flex items-stretch overflow-hidden rounded border-2 border-ink font-bold"><span className="flex items-end bg-[#1f4fa8] px-1 pb-0.5 text-[9px] text-white">IND</span><span className="mono px-2 py-0.5 text-[1.05rem] tracking-[0.08em]">KA 05 AB 4821</span></span></div>
                <div><div className="text-[12px] text-ink-3">{t("truck.valid")}</div><div className="amount mt-1 text-[1.5rem]"><Countdown /> <span className="text-[13px] font-normal text-ink-3">{t("truck.left")}</span></div></div>
              </div>
            </div>
          </div>
        </article>
        <article className={card}>
          <h3 className="text-[20px] font-medium tracking-[-0.01em]">{t("notice.title")}</h3>
          <p className="mt-2 max-w-[46ch] text-ink-2">{t("notice.sub")}</p>
          <div className={panel} style={{ background: "var(--ground-bg)" }}>
            <div className="absolute left-4 right-4 top-4 sm:left-6 sm:right-[-24px] sm:top-6 rounded-lg bg-card p-4 pr-12 shadow-[var(--shadow)] ring-1 ring-black/10">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-2 text-[14px] font-medium"><MailWarning className="size-4 text-ink-3" />{t("notice.name")}</span><Chip tone="risk">{t("notice.days")}</Chip></div>
              <ol className="mt-3 space-y-2 text-[14px]">{(["s1", "s2", "s3"] as const).map((k, i) => <li key={k} className="flex gap-2.5"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-ground-2 text-[11px] font-semibold">{i + 1}</span>{t(`notice.${k}`)}</li>)}</ol>
            </div>
          </div>
        </article>
        <article className={card}>
          <h3 className="text-[20px] font-medium tracking-[-0.01em]">{t("ask.title")}</h3>
          <p className="mt-2 max-w-[46ch] text-ink-2">{t("ask.sub")}</p>
          <div className={panel} style={{ background: "var(--ground-bg)" }}>
            <div className="absolute left-4 right-4 top-4 sm:left-6 sm:right-[-24px] sm:top-6 overflow-hidden rounded-lg bg-card pr-6 shadow-[var(--shadow)] ring-1 ring-black/10">
              <p className="bg-ground px-4 py-2.5 text-[14px] text-ink-2">{t("ask.q")}</p>
              <div className="px-4 py-3"><p className="text-[15px] font-medium">{t("ask.a")}</p><p className="mt-2 inline-flex items-center gap-1.5 rounded bg-blue-soft px-2 py-1 text-[12px] text-blue"><BookOpenCheck className="size-3.5" />{t("ask.source")}</p></div>
            </div>
          </div>
        </article>
        <article className={card}>
          <h3 className="text-[20px] font-medium tracking-[-0.01em]">{t("voice.title")}</h3>
          <p className="mt-2 max-w-[46ch] text-ink-2">{t("voice.sub")}</p>
          <div className={panel} style={{ background: "var(--ground-bg)" }}>
            <div className="absolute left-4 right-4 top-4 sm:left-6 sm:right-[-24px] sm:top-6 overflow-hidden rounded-lg bg-card pr-6 shadow-[var(--shadow)] ring-1 ring-black/10">
              <div className="flex items-center gap-3 bg-ink px-4 py-2.5 text-band-ink"><Mic className="size-4" /><span className="flex h-5 flex-1 items-center gap-[3px]" aria-hidden="true">{[5, 9, 14, 8, 16, 11, 6, 13, 17, 9, 12, 7, 10, 15, 6, 12, 9, 14, 7, 11].map((h, i) => <span key={i} className="w-[3px] rounded-full bg-band-ink/80" style={{ height: h }} />)}</span><span className="mono text-[12px] text-band-ink/70">0:04</span></div>
              <ul className="divide-y divide-line text-[14px]">
                {[["kn", "ಕನ್ನಡ", "ಈ ತಿಂಗಳು ನನ್ನ ಕ್ರೆಡಿಟ್ ಎಷ್ಟು ಅಪಾಯದಲ್ಲಿದೆ?"], ["hi", "हिन्दी", "इस महीने मेरा कितना क्रेडिट खतरे में है?"], ["en", "English", "How much of my credit is at risk this month?"]].map(([l, tag, q]) => (
                  <li key={l} lang={l} className="grid grid-cols-[4.5rem_1fr] gap-2 px-4 py-2"><span className="text-[12px] text-ink-3">{tag}</span>{q}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </div>
    </Section>
  );
}

export async function TryIt() {
  const t = await getTranslations();
  return (
    <Section id="try" className="bg-ground-2/60">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <H2>{t("lp.try_title")}</H2>
          <p className="mt-6 max-w-[40ch] text-[1.15rem] leading-relaxed text-ink-2">{t("try.sub")}</p>
          <p className="mt-6 max-w-[40ch] text-[15px] text-ink-2">{t("try.stack")}</p>
        </div>
        <div className="min-w-0 lg:col-span-6" data-visual><Chat height="h-[600px] max-h-[calc(100svh-180px)] min-h-[480px]" /></div>
      </div>
    </Section>
  );
}

/** Agents on the dark band: one input, the Router, six lanes, then the person. Pulses run along the lines. */
export async function Agents() {
  const t = await getTranslations();
  const lanes = [
    { k: "intake", icon: "ScanText" }, { k: "guard", icon: "ShieldCheck" }, { k: "shield", icon: "Truck" },
    { k: "return", icon: "FileSpreadsheet" }, { k: "rules", icon: "BookOpenCheck" }, { k: "notice", icon: "MailWarning" },
  ] as const;
  return (
    <Section id="agents" dark>
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <H2 className="lg:col-span-6">{t("lp.agents_title")}</H2>
        <p className="max-w-[46ch] text-[1.1rem] leading-relaxed text-band-ink/75 lg:col-span-6 lg:col-start-7 lg:pt-2">{t("agents.sub")}</p>
      </div>
      <PulseDiagram
        input={t("lp.agents_in")} router={{ label: t("agents.router"), d: t("agents.routerd"), icon: "Compass" }}
        lanes={lanes.map((l) => ({ label: l.k === "notice" ? t("lp.notice") : t(`agents.${l.k}`), icon: l.icon }))}
        out={{ label: t("agents.you"), d: t("agents.youd"), icon: "UserCheck" }} pause={t("lp.wa_pause")} play={t("lp.wa_play")} />
    </Section>
  );
}

export async function Accountants() {
  const t = await getTranslations();
  const rows: [string, string, string, React.ReactNode][] = [
    ["Vijaya Precision Works", "29AAKFV5512R1ZB", "₹54,000", <Chip key="a" tone="risk">{t("lp.acc_notice")}</Chip>],
    ["Manjunath Hardware", "29AAJFM4821K1ZX", "₹14,292", <Chip key="b" tone="blue">{t("lp.acc_ready")}</Chip>],
    ["Coastal Fish Traders", "29AACFC1357Q1Z1", "₹0", <Chip key="c" tone="blue">{t("lp.acc_ready")}</Chip>],
    ["Sharma Textiles", "29AAMFS2468P1Z7", "₹0", <Chip key="d" tone="safe">{t("lp.acc_filed")}</Chip>],
  ];
  return (
    <Section id="accountants">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6">
          <H2>{t("acc.title")}</H2>
          <p className="mt-6 max-w-[40ch] text-[1.15rem] leading-relaxed text-ink-2">{t("acc.sub")}</p>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {([["earn1", <Count key="a" prefix="₹" to={200} />], ["earn2", <Count key="b" to={20} suffix="%" />]] as const).map(([k, n]) => <div key={k} className="flex items-baseline gap-5 py-4"><dt className="amount w-20 shrink-0 text-[1.8rem] text-safe" aria-label={t(`acc.${k}`)}>{n}</dt><dd className="text-ink-2">{t(`acc.${k}d`)}</dd></div>)}
          </dl>
          <div className="mt-8"><ArrowBtn href="/demo?as=accountant">{t("acc.cta")}</ArrowBtn></div>
        </div>
        <div className="relative overflow-hidden rounded-lg p-3 sm:p-8 lg:col-span-6" style={{ background: "var(--ground-bg)" }} data-visual>
          <div className="overflow-hidden rounded-lg bg-card shadow-[var(--shadow-lg)] ring-1 ring-black/10">
            <div className="flex h-10 items-center border-b border-line bg-[#f7f8fa] px-4 text-[13px] font-medium">{t("lp.acc_clients")}</div>
            <ul className="divide-y divide-line">
              {rows.map(([n, g, v, chip]) => (
                <li key={g} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-4 sm:flex">
                  <span className="col-span-2 min-w-0 sm:flex-1"><span className="block truncate font-medium">{n}</span><span className="mono text-[12px] text-ink-3">{g}</span></span>
                  <span className="hidden text-right sm:block"><span className="block text-[12px] text-ink-3">{t("credit.risk")}</span><span className="amount text-[1.05rem]">{v}</span></span>
                  {chip}
                  <span className="inline-flex min-h-9 items-center justify-self-end rounded bg-blue px-3 text-[13px] font-medium text-white">{t("lp.acc_approve")}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}

export async function Pricing() {
  const t = await getTranslations("pricing");
  const plans = [
    { k: "owner", price: t("owner_price"), per: "", d: t("owner_d"), hi: false, Icon: Store },
    { k: "plus", price: t("plus_price"), per: t("plus_per"), d: t("plus_d"), hi: true, Icon: Sparkles },
    { k: "acc", price: t("acc_price"), per: t("acc_per"), d: t("acc_d"), hi: false, Icon: Briefcase },
  ];
  return (
    <Section id="pricing">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <H2>{t("title")}</H2>
        <p className="max-w-[36ch] text-[15px] text-ink-3">{t("note")}</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {plans.map((p) => (
          <div key={p.k} className={`flex min-h-[300px] flex-col rounded-lg p-8 ${p.hi ? "bg-ink text-band-ink" : "border border-line bg-card"}`}>
            <div className="flex items-center gap-3"><span className={`grid size-10 place-items-center rounded ${p.hi ? "bg-white/10" : "bg-blue-soft text-blue"}`}><p.Icon className="size-5" strokeWidth={1.75} /></span><h3 className={`text-[20px] font-medium ${p.hi ? "text-band-ink" : "text-ink"}`}>{t(p.k)}</h3></div>
            <div className="mt-6 flex flex-wrap items-baseline gap-x-2"><span className="amount whitespace-nowrap text-[2.2rem] lg:text-[2.8rem]">{p.price}</span>{p.per && <span className={p.hi ? "text-band-ink/60" : "text-ink-3"}>{p.per}</span>}</div>
            <p className={`mt-auto pt-8 text-[1.05rem] ${p.hi ? "text-band-ink/85" : "text-ink-2"}`}>{p.d}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

export async function Faq() {
  const t = await getTranslations("lp");
  const th = await getTranslations("hero");
  const wa = channelLinks("Hi").whatsapp ?? "#try";
  return (
    <Section id="faq">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <H2>{t("faq_title")}</H2>
          <div className="mt-8 flex items-center gap-4"><span className="grid size-12 place-items-center rounded bg-blue-soft text-blue"><MessageCircleQuestion className="size-6" strokeWidth={1.75} /></span><ArrowBtn href={wa} external>{th("cta")}</ArrowBtn></div>
        </div>
        <div className="divide-y divide-line border-y border-line lg:col-span-6">
          {([1, 2, 3, 4, 5] as const).map((n) => (
            <details key={n} className="faq group py-1" open={n === 1}>
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 text-[1.15rem] font-medium">
                {t(`q${n}`)}<span className="grid size-8 shrink-0 place-items-center rounded-full border border-line-strong text-ink-2 transition-transform duration-200 group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-[62ch] pb-6 text-[1.05rem] leading-relaxed text-ink-2">{t(`a${n}`)}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

/** footer.closing: the type close (the line set large, the main action, the QR standee) over the dark footer. */
export async function Closing() {
  const t = await getTranslations();
  const links = channelLinks("Hi");
  const wa = links.whatsapp ?? "#try";
  const target = links.whatsapp ?? links.telegram;
  const qr = target ? await QRCode.toString(target, { type: "svg", margin: 0, color: { dark: "#0b0c0e", light: "#0000" } }) : null;
  const cols = [
    { h: t("lp.foot_product"), l: [["#app", t("credit.panel")], ["#features", t("truck.panel")], ["#how", t("lp.nav_how")], ["#pricing", t("lp.nav_pricing")]] },
    { h: t("lp.foot_try"), l: [["#try", t("lp.nav_try")], ["/demo", t("lp.foot_demo")], ["/login", t("lp.foot_login")], ["/demo?as=accountant", t("lp.nav_acc")]] },
    { h: t("lp.foot_more"), l: [["#faq", t("lp.nav_faq")], ["/mock-portal", t("footer.mock")]] },
  ];
  return (
    <footer id="contact" className="closing dark-ground bg-band px-4 pb-10 pt-24 text-band-ink sm:px-6 lg:min-h-[100svh] lg:pt-[120px]">
      <div className="wrap mx-auto flex max-w-[1200px] flex-col gap-12 lg:min-h-[calc(100svh-160px)]">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <h2 className="display text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[0.98]">{t("lp.close_title")}</h2>
            <div className="mt-10 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap">
              <ArrowBtn href={wa} external className="px-5 text-base">{t("hero.cta")}</ArrowBtn>
              {links.telegram && <a href={links.telegram} target="_blank" rel="noreferrer" className="press inline-flex min-h-11 items-center justify-center gap-2 rounded border border-white/25 px-5 font-medium hover:border-white/60 focus-visible:outline-white"><TelegramIcon className="size-5" />Telegram</a>}
            </div>
          </div>
          {qr && (
            <div className="w-44 justify-self-start rounded-lg bg-white p-4 text-ink lg:col-span-4 lg:justify-self-end">
              <div className="aspect-square" dangerouslySetInnerHTML={{ __html: qr }} />
              <p className="mt-3 text-center text-[14px] font-medium">{t("lp.close_scan")}</p>
            </div>
          )}
        </div>
        <div className="mt-auto grid gap-10 pt-6 lg:grid-cols-12">
          <div className="lg:col-span-5"><Wordmark light /><p className="mt-4 max-w-[40ch] text-[14px] text-band-ink/75">{t("footer.made")}</p><p className="mt-2 max-w-[44ch] text-[14px] text-band-ink/65">{t("footer.sim")}</p></div>
          {cols.map((c) => (
            <nav key={c.h} className="lg:col-span-2" aria-label={c.h}>
              <h3 className="text-[13px] text-band-ink/65">{c.h}</h3>
              <ul className="mt-2 space-y-1">{c.l.map(([href, label]) => <li key={href + label}><Link href={href} className="draw inline-flex min-h-11 items-center text-[15px] text-band-ink/90 hover:text-band-ink focus-visible:outline-white">{label}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
      </div>
    </footer>
  );
}
