import { getTranslations } from "next-intl/server";
import type { PortalGuide as Guide } from "@/engine/portalguide";
import { Panel } from "./ui";
import { CopyAmount } from "./CopyAmount";

const Steps = ({ items, start = 1 }: { items: string[]; start?: number }) => (
  <ol start={start} className="list-decimal space-y-2 pl-5 text-[0.95rem] marker:font-semibold marker:text-ink-3">
    {items.map((s) => <li key={s}>{s}</li>)}
  </ol>
);

/** "How to file this on gst.gov.in": the real portal steps with Lekha's numbers in the portal's boxes. */
export async function PortalGuide({ guide: p }: { guide: Guide }) {
  const t = await getTranslations("app");
  return (
    <Panel title={p.title}>
      <div className="space-y-6 p-5">
        <p className="text-[0.95rem] text-ink-2">{p.intro}</p>
        {p.demo && <p className="rounded-xl bg-amber-soft/50 px-3 py-2 text-[0.9rem]">{p.demo}</p>}
        <section className="space-y-3">
          <h3 className="font-semibold">{p.g1.title}</h3>
          <Steps items={p.g1.steps} />
        </section>
        <section className="space-y-3">
          <h3 className="font-semibold">{p.g3b.title}</h3>
          <Steps items={p.g3b.before} />
          <div className="space-y-3">
            {p.g3b.boxes.map((b) => (
              <div key={b.box} className="rounded-xl ring-1 ring-line">
                <p className="border-b border-line bg-ground-2/60 px-4 py-2 text-[0.92rem] font-medium">{b.label}</p>
                <dl className="divide-y divide-line">
                  {b.cells.map((c) => (
                    <div key={c.head} className="flex items-center justify-between gap-3 px-4 py-1.5 text-[0.9rem]">
                      <dt className="text-ink-2">{c.head}</dt>
                      <dd><CopyAmount value={c.amount} done={t("copied")} /></dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <ul className="space-y-1.5 text-[0.88rem] text-ink-2">{p.g3b.notes.map((n) => <li key={n}>• {n}</li>)}</ul>
          <Steps items={p.g3b.after} start={p.g3b.before.length + 1} />
        </section>
        <p className="rounded-xl bg-ground px-3 py-2 text-[0.9rem] ring-1 ring-line">{p.arn}</p>
      </div>
    </Panel>
  );
}
