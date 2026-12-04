import type { Metadata } from "next";
import QRCode from "qrcode";
import { getTranslations } from "next-intl/server";
import { Wordmark } from "@/components/brand";
import { env } from "@/lib/env";
import { getLive } from "@/lib/live";
import { LiveFeed } from "./LiveFeed";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Live · Lekha.ai" };

/** For the projector: real messages reaching Lekha, as they arrive, plus a QR so the room can join in. */
export default async function LivePage() {
  const t = await getTranslations("live");
  const tryUrl = `${env.APP_URL}/try`;
  const qr = await QRCode.toString(tryUrl, { type: "svg", margin: 0, color: { dark: "#111512", light: "#0000" } });
  return (
    <main className="band min-h-dvh">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
        <div className="lg:col-span-8">
          <Wordmark light />
          <h1 className="display mt-8 text-[clamp(2.2rem,4.6vw,3.6rem)]">{t("title")}</h1>
          <p className="mt-3 max-w-2xl text-[1.1rem] text-band-ink/75">{t("sub")}</p>
          <div className="mt-8"><LiveFeed initial={await getLive()} /></div>
        </div>
        <aside className="lg:col-span-4">
          <div className="mx-auto w-full max-w-72 overflow-hidden rounded-[22px] bg-card text-ink shadow-[var(--shadow-lg)] lg:sticky lg:top-12">
            <div className="p-6"><div className="aspect-square" dangerouslySetInnerHTML={{ __html: qr }} /></div>
            <p className="border-t border-line px-4 py-3 text-center font-semibold">{t("scan")}</p>
            <p className="px-4 pb-4 text-center text-[0.85rem] text-ink-3">{tryUrl.replace(/^https?:\/\//, "")}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
