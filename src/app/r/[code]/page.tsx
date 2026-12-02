import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { db, t as T } from "@/db";
import { env } from "@/lib/env";
import { JoinCard } from "@/components/JoinCard";

export const dynamic = "force-dynamic";

export default async function Referral({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const t = await getTranslations("join");
  const acc = await db.query.users.findFirst({ where: eq(T.users.referralCode, code.toUpperCase()) });
  if (!acc || acc.role !== "accountant") return <JoinCard title={t("expired")} />;
  return (
    <JoinCard title={t("ref_title", { name: (acc.name ?? "").replace(/^Demo: /, "") })} sub={t("ref_sub")}
      whatsapp={env.WHATSAPP_DISPLAY_NUMBER ? `https://wa.me/${env.WHATSAPP_DISPLAY_NUMBER}?text=${encodeURIComponent(`START ${acc.referralCode}`)}` : null}
      telegram={env.TELEGRAM_BOT_USERNAME ? `https://t.me/${env.TELEGRAM_BOT_USERNAME}?start=ref_${acc.referralCode}` : null}
      waLabel={t("wa")} tgLabel={t("tg")} />
  );
}
