import Link from "next/link";
import QRCode from "qrcode";
import { getTranslations } from "next-intl/server";
import { ArrowRight, BadgeCheck, Calculator, Camera, Check, CheckCheck, Globe, KeyRound, Mic, ScanSearch, ShieldCheck, Smartphone, Wifi } from "lucide-react";
import { LogoMark, TelegramIcon, WhatsAppIcon, Wordmark } from "@/components/brand";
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

/**
 * Plain 3-step owner promise on the homepage (replacing developer agent rosters).
 * Technical breakdown, Lyzr agents, and model stack live cleanly on /judges.
 */
export async function OwnerPromise() {
  const t = await getTranslations("promise");
  const steps = [
    { n: "01", k: "s1", Icon: Camera },
    { n: "02", k: "s2", Icon: Calculator },
    { n: "03", k: "s3", Icon: KeyRound },
  ] as const;
  return (
    <section id="promise" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24" aria-labelledby="promise-title">
      <div className="rounded-[28px] bg-card p-6 ring-1 ring-line sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 id="promise-title" className="display text-[clamp(2rem,4.4vw,3.3rem)]">{t("title")}</h2>
            <p className="mt-3 text-[1.08rem] leading-relaxed text-ink-2">{t("sub")}</p>
          </div>
          <Link href="/judges" className="draw inline-flex items-center gap-1.5 text-[0.95rem] font-medium text-blue">
            {t("arch_link")}<ArrowRight className="size-4" />
          </Link>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(({ n, k, Icon }) => (
            <li key={k} className="flex flex-col rounded-2xl bg-ground p-5 ring-1 ring-line">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-ink text-mark">
                  <Icon className="size-5" strokeWidth={1.9} />
                </span>
                <span className="mono text-[0.82rem] font-semibold text-ink-3">{n}</span>
              </div>
              <h3 className="mt-4 text-[1.12rem] font-semibold leading-snug">{t(k)}</h3>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-2">{t(`${k}d`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Concise Homepage Trust & DPDP Privacy Card brought cleanly to shop owners. */
export async function PrivacyCard() {
  const t = await getTranslations("trust");
  const pts = ["p1", "p2", "p3", "p4"] as const;
  return (
    <section id="privacy" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 sm:pb-24" aria-labelledby="privacy-title">
      <div className="rounded-[28px] border border-line bg-band p-6 text-band-ink sm:p-9">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[0.82rem] font-medium text-mark">
              <ShieldCheck className="size-4" />{t("badge")}
            </span>
            <h2 id="privacy-title" className="display mt-4 text-[clamp(1.9rem,3.8vw,2.8rem)]">{t("title")}</h2>
            <p className="mt-3 text-[1rem] leading-relaxed text-band-ink/80">{t("sub")}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {pts.map((k) => (
              <li key={k} className="flex items-start gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/12">
                <Check className="mt-0.5 size-4 shrink-0 text-mark" strokeWidth={2.5} />
                <div>
                  <div className="text-[0.95rem] font-semibold">{t(k)}</div>
                  <div className="mt-0.5 text-[0.84rem] leading-snug text-band-ink/75">{t(`${k}d`)}</div>
                </div>
              </li>
            ))}
          </ul>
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

export async function Pricing() {
  const t = await getTranslations("pricing");
  const plans = [
    { k: "owner", price: t("owner_price"), per: t("owner_per"), sub: t("owner_sub"), d: t("owner_d"), items: [t("owner_f1"), t("owner_f2"), t("owner_f3"), t("owner_f4")], cta: t("start"), href: "/try", hi: false },
    { k: "plus", price: t("plus_price"), per: t("plus_per"), sub: t("plus_sub"), d: t("plus_d"), items: [t("plus_f1"), t("plus_f2"), t("plus_f3"), t("plus_f4"), t("plus_f5")], cta: t("plus_cta"), href: "/demo?as=owner", hi: true },
  ];
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32" aria-labelledby="pricing-title">
      <h2 id="pricing-title" className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">{t("title")}</h2>
      <p className="mt-4 max-w-2xl text-[1.02rem] leading-snug text-ink-2">{t("note")}</p>
      <div className="mt-10 grid max-w-5xl gap-5 md:grid-cols-2">
        {plans.map((p) => (
          <div key={p.k} className={`flex flex-col rounded-[24px] p-7 sm:p-8 ${p.hi ? "band" : "bg-card ring-1 ring-line"}`}>
            <h3 className={`text-[1.1rem] font-medium ${p.hi ? "text-band-ink/80" : "text-ink-2"}`}>{t(p.k)}</h3>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2">
              <span className={`amount whitespace-nowrap text-[clamp(2.4rem,4vw,3.1rem)] ${p.hi ? "text-mark" : ""}`}>{p.price}</span>
              {p.per && <span className={p.hi ? "text-band-ink/70" : "text-ink-3"}>{p.per}</span>}
            </div>
            <p className={`mt-1.5 text-[0.9rem] font-medium ${p.hi ? "text-mark/90" : "text-ink-3"}`}>{p.sub}</p>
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
                {[[t("final.slip1"), "20"], [t("final.slip2"), "6"], [t("final.slip3"), "₹14,292"], [t("final.slip4"), t("final.slip4v")]].map(([k, v]) => (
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
              <li><a href="#compliance" className={link}>{t("nav.compliance")}</a></li>
              <li><a href="#pricing" className={link}>{t("nav.pricing")}</a></li>
              <li><Link href="/judges" className={link}>{t("nav.judges")}</Link></li>
              <li><Link href="/evals" className={link}>{t("footer.evals")}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-[0.9rem] font-semibold text-mark">{t("footer.c_demos")}</h2>
            <ul className={`mt-4 ${col}`}>
              <li><a href="/demo?as=owner" className={link}>{t("roles.owner")}</a></li>
              <li><a href="/demo?as=canteen" className={link}>{t("roles.canteen")}</a></li>
              <li><a href="/demo?as=janai" className={link}>{t("roles.janai")}</a></li>
              <li><a href="/story" className={link}>{t("nav.story")}</a></li>
              <li><Link href="/t/demo" className={link}>{t("footer.driver")}</Link></li>
              <li><Link href="/mock-portal" className={link}>{t("footer.mock")}</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-[0.9rem] font-semibold text-mark">{t("footer.c_built")}</h2>
            <ul className={`mt-4 ${col}`}>
              <li><Link href="/judges" className={link}>{t("nav.judges")}</Link></li>
              <li><Link href="/evals" className={link}>{t("footer.evals")}</Link></li>
              <li><span className="text-band-ink/75">Telegram &amp; Web live · WhatsApp pending Meta</span></li>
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
