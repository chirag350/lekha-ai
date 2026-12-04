"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Globe } from "lucide-react";
import { TelegramIcon, WhatsAppIcon } from "@/components/brand";
import type { Live } from "@/lib/live";

const KINDS = ["image", "document", "audio", "text", "button", "contact"] as const;
const LANG: Record<string, string> = { en: "EN", hi: "हिं", kn: "ಕನ್ನ" };
/** Seconds as people read them: under a second shows as "<1". */
const secs = (v: number) => (v < 1 ? "<1" : String(v));
const time = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });

function ChannelIcon({ c }: { c: string }) {
  if (c === "telegram") return <TelegramIcon className="size-5 text-[#5bb8ea]" />;
  if (c === "whatsapp") return <WhatsAppIcon className="size-5 text-[#4fd08a]" />;
  return <Globe className="size-5 text-band-ink/80" strokeWidth={1.75} />;
}

/** The projector feed: polls /api/live every 3 s; rows it has not shown before arrive with a highlighter swipe. */
export function LiveFeed({ initial }: { initial: Live }) {
  const t = useTranslations("live");
  const [live, setLive] = useState(initial);
  const seen = useRef(new Set(initial.rows.map((r) => r.id)));
  const [fresh, setFresh] = useState<Set<string>>(new Set());

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const next = (await (await fetch("/api/live", { cache: "no-store" })).json()) as Live;
        if (!alive) return;
        const added = next.rows.filter((r) => !seen.current.has(r.id)).map((r) => r.id);
        added.forEach((id) => seen.current.add(id));
        setFresh(new Set(added));
        setLive(next);
      } catch { /* the next tick tries again */ }
    };
    const id = setInterval(tick, 3000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const s = live.stats;
  const stats = [
    { k: "messages", v: String(s.messages) },
    { k: "people", v: String(s.people) },
    { k: "bills", v: String(s.bills) },
    { k: "reply", v: s.medianReplySecs == null ? "—" : `${secs(s.medianReplySecs)}s` },
  ] as const;

  return (
    <div>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[20px] bg-white/10 md:grid-cols-4">
        {stats.map(({ k, v }) => (
          <div key={k} className="bg-band px-5 py-4">
            <dt className="text-[0.9rem] text-band-ink/65">{t(k)}</dt>
            <dd className="amount mt-1 text-[clamp(2rem,4vw,3rem)] text-mark">{v}</dd>
          </div>
        ))}
      </dl>

      {live.rows.length === 0 ? (
        <p className="mt-8 rounded-[20px] bg-white/[0.05] px-6 py-10 text-center text-[1.1rem] text-band-ink/75">{t("empty")}</p>
      ) : (
        <ol className="mt-6 divide-y divide-white/10 overflow-hidden rounded-[20px] bg-white/[0.04] ring-1 ring-white/10" aria-live="polite">
          {live.rows.map((r) => {
            const kind = (KINDS as readonly string[]).includes(r.kind) ? r.kind : "text";
            const recent = new Date(live.now).getTime() - new Date(r.at).getTime() < 5 * 60_000;
            return (
              <li key={r.id} className={`flex items-center gap-4 px-5 py-3.5 ${fresh.has(r.id) ? "live-new" : ""}`}>
                <ChannelIcon c={r.channel} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[1.08rem] font-semibold">{t(`k_${kind}`)}</span>
                  <span className="block text-[0.88rem] text-band-ink/60">{t("person", { id: r.tag })} · <span lang={r.lang}>{LANG[r.lang] ?? r.lang}</span></span>
                </span>
                <span className="text-right">
                  <span className={`block text-[0.95rem] font-medium ${r.replySecs != null ? "text-mark" : "text-band-ink/60"}`}>
                    {r.replySecs != null ? t("replied", { s: secs(r.replySecs) }) : recent ? t("waiting") : t("no_reply")}
                  </span>
                  <span className="tnum block text-[0.82rem] text-band-ink/50">{time.format(new Date(r.at))}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-3 text-[0.85rem] text-band-ink/50">{t("updated")}</p>
    </div>
  );
}
