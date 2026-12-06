import type { Lang } from "@/db/schema";
import type { buildGstr3b } from "@/gst/returns";
import type { DueDate } from "@/gst/qrmp";
import { portalBoxes, portalAmount, type PortalBox } from "@/gst/portalguide";
import { formatINR } from "@/gst/money";
import { tr, monthName, dmy, type BotKey } from "./i18n";

/** Column names exactly as gst.gov.in prints them. The portal is English-only, so these stay English in every language. */
export const PORTAL_HEADS = { taxable: "Taxable value", igst: "Integrated tax", cgst: "Central tax", sgst: "State/UT tax", cess: "Cess" } as const;

const BOX_KEY: Record<PortalBox["box"], BotKey> = {
  "3.1(a)": "pg_box_31a", "3.1(d)": "pg_box_31d", "4A(3)": "pg_box_4a3", "4A(5)": "pg_box_4a5", "4B(1)": "pg_box_4b1", "4B(2)": "pg_box_4b2",
};

type ReturnRow = {
  period: string; gstr1FiledAt: Date | null;
  data: unknown;
};
type Data = { gstr3b: ReturnType<typeof buildGstr3b>; dueDate: string; dues?: (DueDate & { month: string })[]; gstr1Json?: unknown };

export type PortalGuide = {
  title: string; intro: string; demo: string | null;
  g1: { title: string; steps: string[] };
  g3b: {
    title: string; before: string[];
    /** Only the non-zero columns (3.1 rows always show the taxable value); amounts as the portal wants them typed. */
    boxes: { box: string; label: string; cells: { head: string; amount: string }[] }[];
    notes: string[]; after: string[];
  };
  arn: string;
};

/** Step-by-step filing guide for one return, in the owner's language, with Lekha's numbers placed in the portal's boxes. */
export function portalGuide(r: ReturnRow, lang: Lang, opts: { demo: boolean }): PortalGuide {
  const d = r.data as Data;
  const g = d.gstr3b;
  const t = (k: BotKey, v: Record<string, string | number> = {}) => tr(lang, k, v);
  const R = (p: number) => formatINR(p, lang, { paise: true });
  const g1Due = d.dues?.find((x) => x.kind === "GSTR1" && x.month === r.period)?.due;
  const g1Steps = r.gstr1FiledAt ? [t("pg_g1_done")]
    : !d.gstr1Json ? [t("pg_g1_nojson")]
    : [
      t("pg_g1_1", { period: monthName(r.period, "en") }),
      t("pg_g1_2", { file: `GSTR1_${r.period}.json` }),
      t("pg_g1_3", { taxable: R(g.outward.taxable), tax: R(g.outward.igst + g.outward.cgst + g.outward.sgst + g.outward.cess) }),
      t("pg_g1_4"),
    ];
  const boxes = portalBoxes(g).map((b) => {
    const cells: { head: string; amount: string }[] = (["igst", "cgst", "sgst", "cess"] as const).filter((k) => b[k]).map((k) => ({ head: PORTAL_HEADS[k], amount: portalAmount(b[k]) }));
    if (b.taxable !== undefined) cells.unshift({ head: PORTAL_HEADS.taxable, amount: portalAmount(b.taxable) });
    return { box: b.box, label: t(BOX_KEY[b.box]), cells: cells.length ? cells : [{ head: "", amount: portalAmount(0) }] };
  });
  return {
    title: t("pg_title"), intro: t("pg_intro"), demo: opts.demo ? t("pg_demo") : null,
    g1: { title: t("pg_g1_title", { date: g1Due ? dmy(g1Due) : "—" }), steps: g1Steps },
    g3b: {
      title: t("pg_3b_title", { date: dmy(d.dueDate) }),
      before: [t("pg_3b_1"), t("pg_3b_2")],
      boxes,
      notes: [t("pg_lock"), t("pg_4a_note")],
      after: [t("pg_3b_3", { cash: R(g.cashTotal) }), t("pg_3b_4")],
    },
    arn: t("pg_arn"),
  };
}

/** The same guide as chat messages (WhatsApp/Telegram): one per part, so none gets too long. */
export function portalGuideMessages(p: PortalGuide): string[] {
  const n = (xs: string[], from = 1) => xs.map((s, i) => `${from + i}. ${s}`).join("\n");
  const boxes = p.g3b.boxes.map((b) => `*${b.label}*\n${b.cells.map((c) => (c.head ? `${c.head}: ${c.amount}` : c.amount)).join("\n")}`).join("\n\n");
  return [
    [`*${p.title}*`, p.intro, p.demo ? `⚠️ ${p.demo}` : null].filter(Boolean).join("\n\n"),
    `*${p.g1.title}*\n${n(p.g1.steps)}`,
    `*${p.g3b.title}*\n${n(p.g3b.before)}\n\n${boxes}\n\n${p.g3b.notes.map((x) => `• ${x}`).join("\n")}`,
    `${n(p.g3b.after, p.g3b.before.length + 1)}\n\n✅ ${p.arn}`,
  ];
}
