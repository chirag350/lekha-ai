import { env } from "@/lib/env";
import { RULE_QS, NOTICE_CASES, ruleAnswerCase, noticeDraftCase, billReadCase } from "@/evals/suites";
import { billCases, realCases } from "@/evals/bills";

export const maxDuration = 60;

/** Promptfoo provider endpoint: runs one eval case through the real pipeline. Protected by CRON_SECRET. */
export async function POST(req: Request, { params }: { params: Promise<{ suite: string }> }) {
  if (!env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${env.CRON_SECRET}`) return new Response("Forbidden", { status: 403 });
  const { suite } = await params;
  const { id } = (await req.json()) as { id?: string };
  try {
    if (suite === "rules") { const q = RULE_QS.find((x) => x.id === id); if (q) return Response.json(await ruleAnswerCase(q)); }
    if (suite === "notices") { const c = NOTICE_CASES.find((x) => x.id === id); if (c) return Response.json(await noticeDraftCase(c)); }
    if (suite === "bills") { const c = [...billCases(), ...realCases()].find((x) => x.id === id); if (c) return Response.json(await billReadCase(c)); }
  } catch (e) { return Response.json({ error: String(e).slice(0, 300) }, { status: 500 }); }
  return Response.json({ error: "unknown case" }, { status: 404 });
}
