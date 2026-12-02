import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/guard";
import { ReturnView } from "@/components/app/ReturnView";

export default async function ReturnPage({ params }: { params: Promise<{ period: string }> }) {
  const { business } = await requireOwner();
  const { period } = await params;
  if (!/^\d{4}-\d{2}$/.test(period)) notFound();
  return <ReturnView business={business} period={period} mode="owner" base="/app/return" />;
}
