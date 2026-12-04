import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { db, t as T } from "@/db";
import { tgStart, waStart } from "@/lib/links";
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
      whatsapp={waStart(`ACCOUNTANT ${token}`)}
      telegram={tgStart(`acc_${token}`)}
      waLabel={t("wa")} tgLabel={t("tg")} />
  );
}
