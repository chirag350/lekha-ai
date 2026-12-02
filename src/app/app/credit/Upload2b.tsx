"use client";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { FileJson, Loader2 } from "lucide-react";
import { uploadGstr2b } from "@/app/app/actions";
import { btn } from "@/components/app/ui";

export function Upload2b() {
  const t = useTranslations();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button className={`${btn.ink} w-full`} disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <FileJson className="size-4" />}{t("app.upload_2b")}
      </button>
      <input ref={ref} type="file" accept=".json,application/json" className="hidden" onChange={async (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        setBusy(true);
        const fd = new FormData(); fd.set("file", f);
        const r = await uploadGstr2b(fd);
        setBusy(false); e.target.value = "";
        if ("ok" in r) toast.success(t("app.g2b_done", { entries: r.entries, matched: r.matched, missing: r.missing }));
        else toast.error(t("common.error"));
      }} />
    </>
  );
}
