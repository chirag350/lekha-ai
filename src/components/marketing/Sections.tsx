import Link from "next/link";
import QRCode from "qrcode";
import { getTranslations } from "next-intl/server";
import { ArrowRight, BadgeCheck, BookOpenCheck, Compass, FileSpreadsheet, Globe, Lock, ScanText, ShieldCheck, Truck } from "lucide-react";
import { Stamp, TelegramIcon, WhatsAppIcon, Wordmark } from "@/components/brand";
import { Chat } from "@/components/chat/Chat";
import { channelLinks } from "@/lib/links";
import { Reveal } from "./Reveal";

export async function TryIt() {
  const t = await getTranslations("try");
  return (
    <section id="try" className="ledger-soft border-y border-line py-24 sm:py-32" aria-labelledby="try-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <h2 id="try-title" className="display text-[clamp(2.4rem,5vw,4rem)]">{t("title")}</h2>
          <p className="mt-5 max-w-md text-[1.15rem] leading-relaxed text-ink-2">{t("sub")}</p>
          <p className="mt-6 max-w-md text-[0.95rem] text-ink-3">{t("stack")}</p>
        </div>
        <div className="lg:col-span-7"><Chat /></div>
      </div>
    </section>
  );
}

export async function Agents() {
  const t = await getTranslations("agents");
  const trace = [
    { k: "router", Icon: Compass, ev: "photo · Kannada" },
    { k: "intake", Icon: ScanText, ev: "SCD/1184 · ₹75,520" },
    { k: "guard", Icon: ShieldCheck, ev: "GSTR-2B · filed" },
    { k: "shield", Icon: Truck, ev: "> ₹50,000 · 180 km" },
    { k: "return", Icon: FileSpreadsheet, ev: "GSTR-3B · Nov 2026" },
    { k: "rules", Icon: BookOpenCheck, ev: "CGST s.16(4)" },
  ] as const;
  return (
    <section className="bg-ink py-24 text-paper sm:py-32" aria-labelledby="agents-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="agents-title" className="display text-[clamp(2.4rem,5vw,4rem)]">{t("title")}</h2>
          <p className="mt-5 max-w-md text-[1.15rem] leading-relaxed text-paper/75">{t("sub")}</p>
        </div>
        {/* One bill's trail through the agents, the way the audit log records it. */}
        <ol className="lg:col-span-7">
          {trace.map(({ k, Icon, ev }) => (
            <li key={k} className="grid grid-cols-[1.25rem_8.5rem_1fr] items-baseline gap-x-4 border-b border-paper/10 py-4 sm:grid-cols-[1.25rem_10rem_1fr_auto]">
              <Icon className="size-[18px] translate-y-0.5 text-paper/50" strokeWidth={1.5} />
              <span className="font-medium">{t(k)}</span>
              <span className="text-paper/70">{t(`${k}d`)}</span>
              <span className="tnum col-start-3 text-[0.875rem] text-paper/45 sm:col-start-auto sm:text-right">{ev}</span>
            </li>
          ))}
          <li className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-paper p-5 text-ink">
            <Stamp tone="leaf" tilt={-5} className="text-[0.95rem]"><BadgeCheck className="size-4" />{t("you")}</Stamp>
            <span className="flex-1 text-[1rem] text-ink-2">{t("youd")}</span>
            <span className="inline-flex items-center gap-2 text-[0.875rem] text-ink-3"><Lock className="size-4" strokeWidth={1.5} />PIN · audit log</span>
          </li>
        </ol>
      </div>
    </section>
  );
}

export async function WhereAndBharat() {
  const t = await getTranslations();
  const b = [{ k: "b1" }, { k: "b2" }, { k: "b3" }, { k: "b4" }] as const;
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
      <div className="grid gap-14 lg:grid-cols-2">
        <Reveal>
          <h2 className="display text-[clamp(2.2rem,4.4vw,3.5rem)]">{t("where.title")}</h2>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {[["wa", <WhatsAppIcon key="w" className="size-6 text-wa" />], ["tg", <TelegramIcon key="t" className="size-6 text-[#229ed9]" />], ["web", <Globe key="g" className="size-6 text-ink-3" strokeWidth={1.5} />]].map(([k, icon]) => (
              <li key={k as string} className="flex items-center gap-5 py-5">
                {icon}<div><div className="text-[1.15rem] font-medium">{t(`where.${k}`)}</div><div className="text-ink-2">{t(`where.${k}d`)}</div></div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[1.05rem] text-ink-2">{t("where.same")}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="display text-[clamp(2.2rem,4.4vw,3.5rem)]">{t("bharat.title")}</h2>
          <dl className="mt-10 divide-y divide-line border-y border-line">
            {b.map(({ k }) => (
              <div key={k} className="grid gap-1 py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                <dt className="font-medium">{t(`bharat.${k}`)}</dt>
                <dd className="text-ink-2">{t(`bharat.${k}d`)}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

export async function Accountants() {
  const t = await getTranslations("acc");
  return (
    <section id="accountants" className="ledger [--margin-x:1.25rem] sm:[--margin-x:2.5rem] border-y border-line py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 pl-8 sm:px-6 sm:pl-14 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-6">
          <h2 className="display text-[clamp(2.2rem,4.8vw,3.8rem)]">{t("title")}</h2>
          <p className="mt-5 max-w-lg text-[1.2rem] leading-relaxed text-ink-2">{t("sub")}</p>
          <Link href="/login?as=accountant" className="press mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-5 text-[1.05rem] font-medium text-paper transition-colors duration-150 hover:bg-ink-2">{t("cta")}<ArrowRight className="size-4" /></Link>
        </Reveal>
        <Reveal className="lg:col-span-6" delay={0.1}>
          <div className="rounded-2xl bg-sheet p-7 shadow-[0_8px_24px_rgb(27_32_69/0.08)] ring-1 ring-line sm:p-9">
            <h3 className="headline text-[1.7rem]">{t("earn_title")}</h3>
            <dl className="mt-7 space-y-6">
              <div className="flex items-baseline gap-5"><dt className="display tnum w-32 shrink-0 text-[3.2rem]">{t("earn1")}</dt><dd className="text-[1.1rem] text-ink-2">{t("earn1d")}</dd></div>
              <div className="flex items-baseline gap-5 border-t border-dashed border-ink/20 pt-6"><dt className="display tnum w-32 shrink-0 text-[3.2rem]">{t("earn2")}</dt><dd className="text-[1.1rem] text-ink-2">{t("earn2d")}</dd></div>
            </dl>
          </div>
        </Reveal>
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
      <Reveal className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 id="pricing-title" className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">{t("title")}</h2>
        <p className="max-w-sm text-[0.95rem] leading-snug text-ink-3">{t("note")}</p>
      </Reveal>
      <div className="mt-12 grid overflow-hidden rounded-2xl ring-1 ring-line md:grid-cols-3">
        {plans.map((p) => (
          <div key={p.k} className={`flex flex-col p-7 sm:p-9 ${p.hi ? "cloth" : "bg-sheet"} border-line md:border-l md:first:border-l-0`}>
            <h3 className={`text-[1.1rem] font-medium ${p.hi ? "text-cloth-ink" : "text-ink-2"}`}>{t(p.k)}</h3>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2">
              <span className="display tnum whitespace-nowrap text-[clamp(2.4rem,4vw,3rem)]">{p.price}</span>
              {p.per && <span className={p.hi ? "text-cloth-ink/80" : "text-ink-3"}>{p.per}</span>}
            </div>
            <p className={`mt-4 flex-1 text-[1.05rem] ${p.hi ? "text-cloth-ink/85" : "text-ink-2"}`}>{p.d}</p>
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
  const qr = target ? await QRCode.toString(target, { type: "svg", margin: 0, color: { dark: "#1b2045", light: "#0000" } }) : null;
  return (
    <section className="cloth overflow-hidden py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-8">
          <h2 className="display text-[clamp(2.6rem,6.4vw,5rem)] text-cloth-ink">{t("final.title")}</h2>
          <p className="mt-5 text-[1.3rem] text-cloth-ink/85">{t("final.sub")}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={links.whatsapp ?? "#try"} className="press inline-flex h-12 items-center gap-2.5 rounded-full bg-cloth-ink px-6 text-[1.05rem] font-medium text-cloth"><WhatsAppIcon className="size-5 text-wa" />{t("hero.cta")}</a>
            {links.telegram && <a href={links.telegram} className="press inline-flex h-12 items-center gap-2 rounded-full border border-cloth-ink/40 px-5 font-medium text-cloth-ink"><TelegramIcon className="size-5" />Telegram</a>}
            <Link href="/demo" className="press inline-flex h-12 items-center gap-2 rounded-full border border-cloth-ink/40 px-5 font-medium text-cloth-ink transition-colors duration-150 hover:border-cloth-ink">{t("final.demo")}<ArrowRight className="size-4" /></Link>
          </div>
        </Reveal>
        <Reveal className="lg:col-span-4" delay={0.1}>
          {qr ? (
            <>
              <div className="stitch mx-auto w-fit rounded-3xl p-3">
                <div className="size-52 rounded-2xl bg-paper p-5" dangerouslySetInnerHTML={{ __html: qr }} />
              </div>
              <p className="mt-3 text-center font-medium text-cloth-ink/85">{t("hero.scan")}</p>
            </>
          ) : (
            // A month-end slip from the labelled demo business: what one month with Lekha looks like.
            <div className="stitch mx-auto max-w-sm rounded-3xl p-3">
              <div className="ledger-soft rounded-2xl p-6 text-ink shadow-[var(--shadow-lg)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">{t("final.slip_title")}</span>
                  <span className="text-[0.8rem] text-ink-3">{t("final.slip_demo")}</span>
                </div>
                <dl className="mt-4 divide-y divide-[var(--rule-strong)]">
                  {[[t("final.slip1"), "20"], [t("final.slip2"), "6"], [t("final.slip3"), "₹12,528"], [t("final.slip4"), t("final.slip4v")]].map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-4 py-2.5"><dt className="text-ink-2">{k}</dt><dd className="tnum text-right font-medium">{v}</dd></div>
                  ))}
                </dl>
                <div className="mt-4 text-right"><Stamp tone="leaf" tilt={-6} className="text-sm">{t("app.approved")}</Stamp></div>
              </div>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

export async function Footer() {
  const t = await getTranslations("footer");
  return (
    <footer className="bg-paper-2 py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xl space-y-3">
          <Wordmark />
          <p className="text-[0.95rem] text-ink-2">{t("made")}</p>
          <p className="text-[0.9rem] text-ink-3">{t("sim")}</p>
        </div>
        <nav className="flex gap-6 text-[0.95rem] font-medium text-ink-2">
          <Link href="/mock-portal" className="hover:text-ink">{t("mock")}</Link>
          <Link href="/demo" className="hover:text-ink">Demo</Link>
        </nav>
      </div>
    </footer>
  );
}
