"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import QRCode from "qrcode";
import { Check, Copy, RefreshCw } from "lucide-react";
import { TelegramIcon, WhatsAppIcon } from "@/components/brand";

type Code = { token: string; code: string; whatsapp: string | null; telegram: string | null };

export function LoginCode({ expired: initialExpired }: { expired: boolean }) {
  const t = useTranslations("login");
  const router = useRouter();
  const [code, setCode] = useState<Code | null>(null);
  const [expired, setExpired] = useState(initialExpired);
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fresh = useCallback(async () => {
    const r = await fetch("/api/auth/code", { method: "POST" });
    setCode(await r.json());
    setExpired(false);
  }, []);
  useEffect(() => {
    let live = true;
    fetch("/api/auth/code", { method: "POST" }).then((r) => r.json()).then((c: Code) => { if (live) setCode(c); });
    return () => { live = false; };
  }, []);

  // On a computer, the fastest way is to scan: the phone opens WhatsApp with the code already typed.
  useEffect(() => {
    const target = code?.whatsapp ?? code?.telegram;
    if (!target) return;
    let live = true;
    QRCode.toString(target, { type: "svg", margin: 0, color: { dark: "#111512", light: "#0000" } }).then((s) => { if (live) setQr(s); });
    return () => { live = false; };
  }, [code]);

  useEffect(() => {
    if (!code) return;
    const id = setInterval(async () => {
      const r = await (await fetch(`/api/auth/poll?token=${code.token}`, { cache: "no-store" })).json();
      if (r.status === "ok") { clearInterval(id); router.replace(r.next); }
      if (r.status === "expired") { clearInterval(id); setExpired(true); }
    }, 1500);
    return () => clearInterval(id);
  }, [code, router]);

  const digits = (code?.code ?? "····").split("");
  const copy = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(`LOGIN ${code.code}`).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="rounded-[28px] bg-card p-5 shadow-[var(--shadow-lg)] ring-1 ring-line sm:p-9">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.95rem] font-medium text-ink-3">{t("code")}</span>
        <button type="button" onClick={copy} disabled={!code}
          className="press inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-[0.85rem] font-medium ring-1 ring-line-strong hover:ring-ink-3 disabled:opacity-40">
          {copied ? <Check className="size-4 text-safe" /> : <Copy className="size-4" />}{copied ? t("copied") : t("copy")}
        </button>
      </div>
      <div className="mt-4 flex items-center gap-1.5 sm:gap-2" aria-label={code ? `LOGIN ${code.code}` : undefined}>
        <span className="mr-1 rounded-xl bg-ink px-2.5 py-2 font-mono text-[0.95rem] font-semibold tracking-[0.06em] text-mark sm:px-3 sm:text-[1.1rem]">LOGIN</span>
        {digits.map((d, i) => (
          <span key={i} className="grid h-14 w-11 place-items-center rounded-2xl bg-ground text-[1.9rem] font-semibold tabular-nums ring-1 ring-line sm:h-[4.5rem] sm:w-14 sm:text-[2.2rem]">{d}</span>
        ))}
      </div>

      {expired ? (
        <div className="mt-8 rounded-2xl bg-risk-soft p-5">
          <p className="font-medium text-risk">{t("expired")}</p>
          <button onClick={fresh} className="press mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-band px-5 font-medium text-band-ink"><RefreshCw className="size-4" />{t("new")}</button>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-3">
            {code?.whatsapp && <a href={code.whatsapp} target="_blank" rel="noreferrer" className="press inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-wa px-6 text-[1.05rem] font-semibold text-white hover:bg-wa-deep"><WhatsAppIcon />{t("wa")}</a>}
            {code?.telegram && <a href={code.telegram} target="_blank" rel="noreferrer" className="press inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-[#229ed9] px-6 text-[1.05rem] font-semibold text-white hover:brightness-105"><TelegramIcon />{t("tg")}</a>}
          </div>
          {qr && (
            <div className="mt-8 hidden items-center gap-5 rounded-2xl bg-ground p-4 md:flex">
              <div className="size-28 shrink-0 rounded-xl bg-card p-2.5 ring-1 ring-line" dangerouslySetInnerHTML={{ __html: qr }} />
              <p className="text-[0.98rem] text-ink-2">{t("scan")}</p>
            </div>
          )}
          <p className="mt-6 inline-flex items-center gap-2.5 text-ink-2" role="status">
            <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-safe opacity-60" /><span className="relative inline-flex size-2.5 rounded-full bg-safe" /></span>
            {t("waiting")}
          </p>
        </>
      )}
    </div>
  );
}
