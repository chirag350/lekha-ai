import { z } from "zod";
import { env } from "@/lib/env";
import { db, t } from "@/db";
import { agents, type AgentName } from "./defs";
import { lyzrChat, extractJson } from "./lyzr";
import { generate, llmProvider } from "./llm";

type Out<N extends AgentName> = z.infer<(typeof agents)[N]["schema"]>;

/**
 * Runs one of our agents. Lyzr Studio is the primary runtime; if an agent isn't configured there or the call fails,
 * the same instructions run on the LLM directly (OpenAI-compatible server or Gemini) so the product keeps working. Every run is logged in agent_runs.
 */
export async function runAgent<N extends AgentName>(
  name: N,
  input: Record<string, unknown>,
  ctx: { businessId?: string | null; userId?: string | null; summary?: string },
): Promise<Out<N>> {
  const def = agents[name];
  const agentId = env[def.env as keyof typeof env] as string | undefined;
  const message = JSON.stringify(input);
  const started = Date.now();

  if (env.LYZR_API_KEY && agentId) {
    try {
      const text = await lyzrChat({
        agentId, userId: ctx.userId ?? "system", sessionId: `${agentId}-${ctx.businessId ?? "anon"}-${name}`, message,
      });
      const out = def.schema.parse(extractJson(text)) as Out<N>;
      await log(name, "lyzr", true, started, ctx);
      return out;
    } catch (e) {
      await log(name, "lyzr", false, started, { ...ctx, summary: String(e).slice(0, 200) });
    }
  }
  const t0 = Date.now();
  try {
    const text = await generate({
      system: `${def.instructions}`,
      parts: [{ text: message }],
      jsonSchema: z.toJSONSchema(def.schema),
      task: name === "noticeTriage" ? "draft" : "text",
    });
    const out = def.schema.parse(extractJson(text)) as Out<N>;
    await log(name, llmProvider(), true, t0, ctx);
    return out;
  } catch (e) {
    await log(name, llmProvider(), false, t0, { ...ctx, summary: String(e).slice(0, 200) });
    throw e;
  }
}

export async function log(
  agent: string, provider: "lyzr" | "gemini" | "openai" | "code", ok: boolean, started: number,
  ctx: { businessId?: string | null; summary?: string },
) {
  await db.insert(t.agentRuns).values({
    agent, provider, ok, ms: Date.now() - started, businessId: ctx.businessId ?? null, summary: ctx.summary ?? null,
  }).catch(() => {});
}
