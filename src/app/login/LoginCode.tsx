"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2, RefreshCw } from "lucide-react";
import { TelegramIcon, WhatsAppIcon } from "@/components/brand";

type Code = { token: string; code: string; whatsapp: string | null; telegram: string | null };

export function LoginCode({ expired: initialExpired }: { expired: boolean }) {
  const t = useTranslations("login");
  const router = useRouter();
  const [code, setCode] = useState<Code | null>(null);
  const [expired, setExpired] = useState(initialExpired);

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

  useEffect(() => {
    if (!code) return;
    const id = setInterval(async () => {
      const r = await (await fetch(`/api/auth/poll?token=${code.token}`, { cache: "no-store" })).json();
      if (r.status === "ok") { clearInterval(id); router.replace(r.next); }
      if (r.status === "expired") { clearInterval(id); setExpired(true); }
    }, 1500);
    return () => clearInterval(id);
  }, [code, router]);

  return (
    <div className="rounded-2xl bg-card p-7 shadow-[var(--shadow-lg)] ring-1 ring-line sm:p-9">
      <div className="text-[0.95rem] font-medium text-ink-3">{t("code")}</div>
      <div className="mt-2 flex items-center gap-3">
        <span className="display tnum text-[3.6rem] tracking-[0.06em]">{code ? `LOGIN ${code.code}` : "LOGIN ····"}</span>
      </div>
      {expired ? (
        <div className="mt-6">
          <p className="text-risk">{t("expired")}</p>
          <button onClick={fresh} className="press mt-3 inline-flex items-center gap-2 rounded-xl bg-blue hover:bg-blue-2 px-5 py-3 font-semibold text-white"><RefreshCw className="size-4" />{t("new")}</button>
        </div>
      ) : (
        <>
          <div className="mt-7 flex flex-col gap-3">
            {code?.whatsapp && <a href={code.whatsapp} target="_blank" rel="noreferrer" className="press inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-wa px-6 py-3.5 font-semibold text-white"><WhatsAppIcon />{t("wa")}</a>}
            {code?.telegram && <a href={code.telegram} target="_blank" rel="noreferrer" className="inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-[#229ed9] px-6 py-3.5 font-semibold text-white"><TelegramIcon />{t("tg")}</a>}
          </div>
          <p className="mt-6 inline-flex items-center gap-2 text-ink-2"><Loader2 className="size-4 animate-spin" />{t("waiting")}</p>
        </>
      )}
    </div>
  );
}
