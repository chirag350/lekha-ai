import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { db, t as T } from "@/db";
import { env } from "@/lib/env";
import { findToken } from "@/lib/tokens";
import { JoinCard } from "@/components/JoinCard";

export const dynamic = "force-dynamic";

export default async function JoinAsAccountant({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getTranslations("join");
  const tok = await findToken("accountant_link", token);
  const biz = tok?.businessId ? await db.query.businesses.findFirst({ where: eq(T.businesses.id, tok.businessId) }) : null;
  if (!biz) return <JoinCard title={t("expired")} />;
  return (
    <JoinCard title={t("acc_title", { business: biz.name })} sub={t("acc_sub")}
      whatsapp={env.WHATSAPP_DISPLAY_NUMBER ? `https://wa.me/${env.WHATSAPP_DISPLAY_NUMBER}?text=${encodeURIComponent(`ACCOUNTANT ${token}`)}` : null}
      telegram={env.TELEGRAM_BOT_USERNAME ? `https://t.me/${env.TELEGRAM_BOT_USERNAME}?start=acc_${token}` : null}
      waLabel={t("wa")} tgLabel={t("tg")} />
  );
}
