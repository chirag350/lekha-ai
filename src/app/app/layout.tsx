import type { Metadata } from "next";
import { requireOwner } from "@/lib/guard";
import { Shell } from "@/components/app/Shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Workspace — Lekha.ai · Bills, taxes and deadlines for Indian businesses",
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { business } = await requireOwner();
  return <Shell business={business.name.replace(/^Demo: /, "")} demo={business.isDemo}>{children}</Shell>;
}
