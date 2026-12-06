"use client";
import { useTranslations } from "next-intl";
import { Chat } from "@/components/chat/Chat";

/** The landing page's live chat: sample bills plus one rule question to start with. */
export function TryChat({ variant = "card" }: { variant?: "card" | "panel" }) {
  const t = useTranslations("app");
  return <Chat variant={variant} height="h-[min(600px,78svh)]" suggestions={[{ label: t("ask_s3") }, { label: t("ask_s4l"), text: t("ask_s4") }]} />;
}
