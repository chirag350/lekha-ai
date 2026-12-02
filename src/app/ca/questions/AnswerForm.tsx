"use client";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { caAnswerQuestion } from "@/app/app/actions";

export function AnswerForm({ id }: { id: string }) {
  const t = useTranslations("ca");
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); start(async () => {
      const r = await caAnswerQuestion(id, text);
      if ("ok" in r) { toast.success(t("answer_sent")); setText(""); } else toast.error(t("answer_empty"));
    }); }}>
      <label htmlFor={`a-${id}`} className="sr-only">{t("answer_ph")}</label>
      <textarea id={`a-${id}`} value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={t("answer_ph")}
        className="w-full rounded-xl bg-ground px-3 py-2 ring-1 ring-line outline-none focus:ring-2 focus:ring-blue" />
      <button disabled={pending || text.trim().length < 2} className="press inline-flex items-center gap-2 rounded-xl bg-blue hover:bg-blue-2 px-4 py-2 font-medium text-white disabled:opacity-50">
        <Send className="size-4" />{t("answer_send")}
      </button>
    </form>
  );
}
