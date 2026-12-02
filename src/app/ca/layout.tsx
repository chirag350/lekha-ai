import { requireAccountant } from "@/lib/guard";
import { Shell } from "@/components/app/Shell";

export const dynamic = "force-dynamic";

export default async function CaLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAccountant();
  return <Shell business={(user.name ?? "Accountant").replace(/^Demo: /, "")} demo={user.referralCode === "DEMO01"} kind="ca">{children}</Shell>;
}
