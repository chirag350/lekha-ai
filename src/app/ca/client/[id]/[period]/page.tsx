import { notFound } from "next/navigation";
import { requireAccountant } from "@/lib/guard";
import { businessFor } from "@/lib/session";
import { ReturnView } from "@/components/app/ReturnView";

export default async function ClientReturn({ params }: { params: Promise<{ id: string; period: string }> }) {
  const acc = await requireAccountant();
  const { id, period } = await params;
  const biz = await businessFor(acc, id);
  if (!biz || !/^\d{4}-\d{2}$/.test(period)) notFound();
  return (
    <>
      <p className="mb-2 text-[1rem] font-semibold text-cloth">{biz.name.replace(/^Demo: /, "")}</p>
      <ReturnView business={biz} period={period} mode="accountant" base={`/ca/client/${id}`} />
    </>
  );
}
