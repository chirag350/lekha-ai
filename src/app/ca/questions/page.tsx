import { desc, eq, inArray } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { db, t as T } from "@/db";
import { requireAccountant } from "@/lib/guard";
import { Panel, PageTitle } from "@/components/app/ui";
import { Stamp } from "@/components/brand";
import { AnswerForm } from "./AnswerForm";

/** Questions Lekha was not sure about, escalated from clients. */
export default async function Questions() {
  const acc = await requireAccountant();
  const t = await getTranslations("ca");
  const bizIds = (await db.query.accountantLinks.findMany({ where: eq(T.accountantLinks.accountantId, acc.id) })).map((l) => l.businessId);
  const rows = bizIds.length ? await db.select({ q: T.questions, name: T.businesses.name }).from(T.questions).innerJoin(T.businesses, eq(T.businesses.id, T.questions.businessId))
    .where(inArray(T.questions.businessId, bizIds)).orderBy(desc(T.questions.createdAt)).limit(100) : [];
  rows.sort((a, b) => Number(a.q.status === "answered") - Number(b.q.status === "answered"));
  return (
    <>
      <PageTitle title={t("questions")} sub={t("questions_sub")} />
      <div className="space-y-3">
        {rows.map(({ q, name }) => (
          <Panel key={q.id}>
            <div className="space-y-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-[0.85rem] font-medium text-cloth">{name.replace(/^Demo: /, "")}</p><p className="text-[1.05rem]">“{q.question}”</p></div>
                {q.status === "answered" && <Stamp tone="leaf" tilt={-2} className="text-[0.62rem]">{t("answered")}</Stamp>}
              </div>
              {q.status === "answered" ? <p className="rounded-xl bg-paper px-4 py-3 text-[0.95rem] ring-1 ring-line whitespace-pre-wrap">{q.answer}</p> : <AnswerForm id={q.id} />}
            </div>
          </Panel>
        ))}
        {!rows.length && <Panel><p className="px-5 py-10 text-center text-ink-2">{t("questions_none")}</p></Panel>}
      </div>
    </>
  );
}
