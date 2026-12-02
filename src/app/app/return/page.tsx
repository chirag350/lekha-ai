import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/guard";
import { defaultPeriodFor } from "@/engine/flows/returns";

export default async function ReturnIndex() {
  const { business } = await requireOwner();
  redirect(`/app/return/${defaultPeriodFor(business)}`);
}
