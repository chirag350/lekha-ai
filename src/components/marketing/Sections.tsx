import Link from "next/link";
import QRCode from "qrcode";
import { getTranslations } from "next-intl/server";
import { ArrowRight, BookOpenCheck, Calculator, Camera, Compass, FileSpreadsheet, FileWarning, FlaskConical, Globe, KeyRound, ListChecks, Lock, Mic, ScanSearch, ScanText, ShieldCheck, Smartphone, Truck, UserCheck, Wifi, WifiOff } from "lucide-react";
import { LogoMark, TelegramIcon, WhatsAppIcon, Wordmark } from "@/components/brand";
import { TryChat } from "./TryChat";
import { RoleCards } from "@/components/RoleCards";
import { channelLinks, whatsappOn } from "@/lib/links";

export async function TryIt() {
  const t = await getTranslations("try");
  return (
    <section id="try" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 sm:pb-32" aria-labelledby="try-title">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="try-title" className="display text-[clamp(2.4rem,5vw,4rem)]">{t("title")}</h2>
        <p className="mt-4 text-[1.1rem] leading-relaxed text-ink-2">{t("sub")}</p>
      </div>
      <div className="mx-auto mt-10 max-w-3xl"><TryChat /></div>
    </section>
  );
}

export async function Stack() {
  const t = await getTranslations("stack");
  const agents = ["Router", "Reader", "Verifier", "Intake", "Credit Guard", "Truck Shield", "Return", "GST Rules", "Notice Triage"];
  const facts = [
    { k: "f1", Icon: ScanSearch }, { k: "f2", Icon: Calculator }, { k: "f3", Icon: BookOpenCheck },
    { k: "f4", Icon: WifiOff }, { k: "f5", Icon: KeyRound }, { k: "f6", Icon: FlaskConical },
  ] as const;
  const chip = "rounded-full px-2.5 py-1 text-[0.8rem] font-medium";
  return (
    <section id="stack" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 sm:pb-32" aria-labelledby="stack-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="stack-title" className="display max-w-2xl text-[clamp(2.2rem,4.6vw,3.6rem)]">{t("title")}</h2>
        <p className="max-w-sm text-[1.05rem] text-ink-2">{t("sub")}</p>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <article className="flex flex-col rounded-[24px] bg-band p-6 text-band-ink sm:p-7">
          <span className="inline-flex h-12 w-fit items-center rounded-xl bg-white px-3"><img src="/logos/lyzr.webp" alt="Lyzr" className="h-7 w-auto" /></span>
          <h3 className="mt-6 text-[1.6rem] font-semibold leading-tight text-mark">{t("lyzr_t")}</h3>
          <p className="mt-2 text-band-ink/70">{t("lyzr_d")}</p>
          <ul className="mt-6 flex flex-wrap gap-1.5">{agents.map((a) => <li key={a} className={`${chip} bg-white/10 text-band-ink/85`}>{a}</li>)}</ul>
        </article>
        <article className="flex flex-col rounded-[24px] bg-mark p-6 text-ink sm:p-7">
          <span className="inline-flex items-center gap-2.5 text-[1.6rem] font-semibold tracking-[-0.03em]"><img src="/logos/sarvam.svg" alt="" aria-hidden="true" className="size-8" />Sarvam AI</span>
          <h3 className="mt-6 text-[1.6rem] font-semibold leading-tight">{t("sarvam_t")}</h3>
          <p className="mt-2 text-ink/75">{t("sarvam_d")}</p>
          <ul className="mt-6 flex flex-wrap gap-1.5">
            {["Saaras v4", "Bulbul v4"].map((m) => <li key={m} className={`${chip} bg-ink text-mark`}>{m}</li>)}
            {[["en", "English"], ["hi", "हिन्दी"], ["kn", "ಕನ್ನಡ"]].map(([l, n]) => <li key={l} lang={l} className={`${chip} bg-white/60`}>{n}</li>)}
          </ul>
        </article>
        <article className="flex flex-col rounded-[24px] bg-card p-6 ring-1 ring-line sm:p-7">
          <span className="flex items-center gap-2 text-[1.6rem] font-semibold tracking-[-0.03em]"><WhatsAppIcon className="size-7 text-wa" />{t("wa")}</span>
          <h3 className="mt-6 text-[1.6rem] font-semibold leading-tight">{t("wa_t")}</h3>
          <p className="mt-2 text-ink-2">{t("wa_d")}</p>
          <ul className="mt-6 flex flex-wrap gap-1.5">
            {whatsappOn
              ? <li className={`${chip} inline-flex items-center gap-1.5 bg-safe-soft text-wa`}><WhatsAppIcon className="size-3.5" />Cloud API</li>
              : <li><button type="button" popoverTarget="wa-why" className={`${chip} inline-flex items-center gap-1.5 bg-safe-soft text-wa hover:ring-1 hover:ring-wa`}><WhatsAppIcon className="size-3.5" />Cloud API · {t("wa_off")}</button></li>}
            <li className={`${chip} inline-flex items-center gap-1.5 bg-blue-soft text-[#1c7fb0]`}><img src="/logos/telegram.svg" alt="" aria-hidden="true" className="size-3.5" />Telegram Bot API</li>
            <li className={`${chip} inline-flex items-center gap-1.5 bg-ground-2 text-ink-2`}><Globe className="size-3.5" />Web</li>
          </ul>
        </article>
      </div>
      <dl className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {facts.map(({ k, Icon }) => (
          <div key={k} className="flex gap-4 border-t border-line pt-6">
            <Icon className="size-6 shrink-0 text-ink" strokeWidth={1.6} />
            <div><dt className="font-semibold">{t(k)}</dt><dd className="mt-1 text-ink-2">{t(`${k}d`)}</dd></div>
          </div>
        ))}
      </dl>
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
    { k: "rules", Icon: BookOpenCheck, ev: "CGST s.16(4)" },
    { k: "notice", Icon: FileWarning, ev: t("ev_notice") },
  ] as const;
  return (
    <section className="band py-24 sm:py-32" aria-labelledby="agents-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <h2 id="agents-title" className="display text-[clamp(2.2rem,4vw,3.5rem)]">
            {t("title").split(/(?<=[.।])\s+/).map((line, i) => <span key={line} className={`block ${i === 1 ? "text-mark" : ""}`}>{line}</span>)}
          </h2>
          <p className="mt-5 max-w-md text-[1.1rem] leading-relaxed text-band-ink/70">{t("sub")}</p>
        </div>
        {/* One bill's trail through the agents, the way the audit log records it. */}
        <ol className="relative lg:col-span-7">
          <span aria-hidden="true" className="absolute bottom-24 left-[1.1rem] top-5 w-px bg-white/12" />
          {trace.map(({ k, Icon, ev }) => (
            <li key={k} className="relative grid grid-cols-[2.25rem_1fr] items-start gap-x-4 py-2.5 sm:grid-cols-[2.25rem_9rem_1fr_auto] sm:items-center">
              <span className="row-span-3 grid size-9 place-items-center rounded-full bg-[#1c221e] ring-1 ring-white/12 sm:row-span-1"><Icon className="size-[17px] text-band-ink/85" strokeWidth={1.75} /></span>
              <span className="font-medium max-sm:leading-9">{t(k)}</span>
              <span className="col-start-2 text-band-ink/65 sm:col-start-auto">{t(`${k}d`)}</span>
              <span className="mono col-start-2 whitespace-nowrap text-[0.76rem] text-band-ink/45 sm:col-start-auto sm:text-right">{ev}</span>
            </li>
          ))}
          <li className="relative mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-mark p-5 text-ink">
            <span className="grid size-10 place-items-center rounded-full bg-ink text-mark"><UserCheck className="size-5" strokeWidth={2} /></span>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{t("you")}</div>
              <div className="text-[0.98rem] text-ink/75">{t("youd")}</div>
            </div>
            <span className="inline-flex basis-full items-center gap-2 pl-14 text-[0.85rem] text-ink/70 sm:basis-auto sm:pl-0"><Lock className="size-4" strokeWidth={1.75} />{t("pin_log")}</span>
          </li>
        </ol>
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
          <div className="overflow-hidden rounded-[24px] bg-ground ring-1 ring-line">
            <h3 className="px-6 pt-6 text-[1.05rem] font-medium text-ink-2 sm:px-8">{t("earn_title")}</h3>
            <dl className="divide-y divide-line">
              {(["earn1", "earn2"] as const).map((k) => (
                <div key={k} className="flex items-baseline gap-5 px-6 py-6 sm:px-8">
                  <dt className="amount w-28 shrink-0 text-[2.9rem] text-safe">{t(k)}</dt>
                  <dd className="text-[1.08rem] text-ink-2">{t(`${k}d`)}</dd>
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
    { k: "owner", price: t("owner_price"), per: "", d: t("owner_d"), hi: false },
    { k: "plus", price: t("plus_price"), per: t("plus_per"), d: t("plus_d"), hi: true },
    { k: "acc", price: t("acc_price"), per: t("acc_per"), d: t("acc_d"), hi: false },
  ];
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32" aria-labelledby="pricing-title">
      <h2 id="pricing-title" className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">{t("title")}</h2>
      <p className="mt-4 max-w-md text-[1rem] leading-snug text-ink-3">{t("note")}</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div key={p.k} className={`flex flex-col rounded-[24px] p-7 sm:p-8 ${p.hi ? "band" : "bg-card ring-1 ring-line"}`}>
            <h3 className={`text-[1.05rem] font-medium ${p.hi ? "text-band-ink/80" : "text-ink-2"}`}>{t(p.k)}</h3>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2">
              <span className={`amount whitespace-nowrap text-[clamp(2.3rem,4vw,2.9rem)] ${p.hi ? "text-mark" : ""}`}>{p.price}</span>
              {p.per && <span className={p.hi ? "text-band-ink/70" : "text-ink-3"}>{p.per}</span>}
            </div>
            <p className={`mt-4 flex-1 text-[1.05rem] ${p.hi ? "text-band-ink/80" : "text-ink-2"}`}>{p.d}</p>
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
            <div className="mx-auto w-64 rotate-[2deg] overflow-hidden rounded-[22px] bg-card text-ink shadow-[var(--shadow-lg)]">
              <div className="flex items-center gap-2 bg-mark px-4 py-3 text-ink"><LogoMark size={24} /><span className="font-semibold">Lekha.ai</span></div>
              <div className="p-6"><div className="aspect-square" dangerouslySetInnerHTML={{ __html: qr }} /></div>
              <p className="border-t border-line px-4 py-3 text-center font-medium">{t("final.standee")}</p>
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
  return (
    <footer className="py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xl space-y-3">
          <Wordmark />
          <p className="text-[0.95rem] text-ink-2">{t("footer.made")}</p>
          <p className="text-[0.95rem] text-ink-2">{t("footer.team")}</p>
          <p className="text-[0.9rem] text-ink-3">{t("footer.sim")}</p>
        </div>
        <nav className="flex gap-6 text-[0.95rem] font-medium text-ink-2">
          <a href="/story" className="draw hover:text-ink">{t("nav.story")}</a>
          <Link href="/mock-portal" className="draw hover:text-ink">{t("footer.mock")}</Link>
          <a href="#roles" className="draw hover:text-ink">{t("nav.demo")}</a>
        </nav>
      </div>
    </footer>
  );
}
