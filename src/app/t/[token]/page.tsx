import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { db, t as T } from "@/db";
import { findToken } from "@/lib/tokens";
import { LangSwitch } from "@/components/LangSwitch";
import { LogoMark } from "@/components/brand";
import { VehicleForm } from "./VehicleForm";

export const dynamic = "force-dynamic";

/** The only screen a transporter ever sees: one field, big, in their language. */
export default async function Transporter({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getTranslations("transporter");
  const tok = await findToken("transporter", token);
  const e = tok?.refId ? await db.query.ewayBills.findFirst({ where: eq(T.ewayBills.id, tok.refId) }) : null;
  const bill = e ? await db.query.bills.findFirst({ where: eq(T.bills.id, e.billId) }) : null;
  const biz = e ? await db.query.businesses.findFirst({ where: eq(T.businesses.id, e.businessId) }) : null;
  return (
    <main className="ledger-soft min-h-dvh px-4 py-6">
      <div className="mx-auto max-w-md">
        <div className="flex items-center justify-between"><LogoMark size={36} /><LangSwitch /></div>
        <div className="mt-8 rounded-2xl bg-sheet p-6 shadow-[var(--shadow-lg)] ring-1 ring-line">
          <h1 className="headline text-[2rem]">{t("title")}</h1>
          {!e || !bill || !biz ? <p className="mt-4 text-[1.1rem] text-risk">{t("expired")}</p> : (
            <>
              <p className="mt-2 text-[1.1rem] text-ink-2">{t("for", { no: bill.invoiceNo ?? "", business: biz.name.replace(/^Demo: /, "") })}</p>
              <VehicleForm token={token} existing={e.vehicleNo} />
            </>
          )}
        </div>
      </div>
    </main>
  );
}
