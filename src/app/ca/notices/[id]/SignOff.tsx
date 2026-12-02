"use client";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { caApproveNotice } from "@/app/app/actions";

export function SignOff({ id }: { id: string }) {
  const t = useTranslations("ca");
  const [pending, start] = useTransition();
  return (
    <button disabled={pending} onClick={() => start(async () => {
      const r = await caApproveNotice(id);
      if ("ok" in r) toast.success(t("signed")); else toast.error(t("portal_down"));
    })} className="press inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue hover:bg-blue-2 px-5 py-3.5 font-medium text-white disabled:opacity-50">
      <Lock className="size-4" />{t("sign")}
    </button>
  );
}
