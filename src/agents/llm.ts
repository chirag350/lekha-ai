import { env } from "@/lib/env";
import { geminiEmbed, geminiGenerate, normalize, type Part } from "./gemini";

/**
 * The one door to the language model. With LLM_BASE_URL set, every call goes to that OpenAI-v1-compatible server
 * (OpenAI, OpenRouter, Groq, vLLM, Ollama, LM Studio, …); otherwise it goes to Gemini.
 */
export type { Part };
export const isOpenAI = () => !!env.LLM_BASE_URL;
export const llmProvider = (): "openai" | "gemini" => (isOpenAI() ? "openai" : "gemini");
/** True when some model can answer (OpenAI-compatible server or Gemini key). */
export const aiReady = () => isOpenAI() || !!env.GEMINI_API_KEY;
/** True when embeddings (vector search) are available. */
export const embedReady = () => (isOpenAI() ? !!env.LLM_EMBED_MODEL : !!env.GEMINI_API_KEY);

type GenOpts = {
  system: string;
  parts: Part[];
  jsonSchema?: unknown;
  temperature?: number;
  /** "vision" reads documents, "draft" writes notice replies; each has its own model (falls back to the main model). */
  task?: "text" | "vision" | "draft";
  maxTokens?: number;
};

export function generate(opts: GenOpts): Promise<string> {
  return isOpenAI() ? openaiGenerate(opts) : geminiGenerate(opts);
}

export function embed(texts: string[], task: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"): Promise<number[][]> {
  return isOpenAI() ? openaiEmbed(texts) : geminiEmbed(texts, task);
}

// ── OpenAI v1 compatible ─────────────────────────────────────────────────────

async function call(path: string, body: unknown): Promise<any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const res = await fetch(`${env.LLM_BASE_URL!.replace(/\/+$/, "")}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(env.LLM_API_KEY ? { authorization: `Bearer ${env.LLM_API_KEY}` } : {}) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(env.LLM_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`LLM ${path} HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

function toContent(p: Part) {
  if ("text" in p) return { type: "text", text: p.text };
  const url = `data:${p.inlineData.mimeType};base64,${p.inlineData.data}`;
  return p.inlineData.mimeType.startsWith("image/")
    ? { type: "image_url", image_url: { url, detail: "high" } }
    : { type: "file", file: { filename: p.inlineData.mimeType === "application/pdf" ? "document.pdf" : "document", file_data: url } };
}

/** Same time limit and fallback chain as the Gemini path: overloaded/missing/slow/unpaid model → next in LLM_FALLBACK_MODEL. */
async function openaiGenerate(opts: GenOpts): Promise<string> {
  const primary = (opts.task === "vision" ? env.LLM_VISION_MODEL : opts.task === "draft" ? env.LLM_DRAFT_MODEL : undefined) ?? env.LLM_MODEL;
  const fallbacks = (env.LLM_FALLBACK_MODEL ?? "").split(",").map((m) => m.trim());
  const models = [primary, ...fallbacks].filter((m, i, a): m is string => !!m && a.indexOf(m) === i);
  if (!models.length) throw new Error("LLM_MODEL is not set");
  let last: unknown;
  for (const model of models) {
    try {
      const res = await call("/chat/completions", {
        model,
        temperature: opts.temperature ?? 0.2,
        // Caps the reply so OpenRouter doesn't reserve the model's full output budget against a small balance (HTTP 402).
        max_tokens: opts.maxTokens ?? 4096,
        messages: [
          { role: "system", content: opts.system },
          { role: "user", content: opts.parts.map(toContent) },
        ],
        ...(opts.jsonSchema
          ? env.LLM_JSON_MODE === "json_schema"
            ? { response_format: { type: "json_schema", json_schema: { name: "output", schema: opts.jsonSchema } } }
            : env.LLM_JSON_MODE === "json_object" ? { response_format: { type: "json_object" } } : {}
          : {}),
      });
      return res.choices?.[0]?.message?.content ?? "";
    } catch (e) {
      last = e;
      const msg = String(e);
      const retryable = /abort|timeout|HTTP (402|404|408|429|5\d\d)/i.test(msg);
      if (!retryable) throw e;
      console.warn(`llm ${model} failed (${msg.slice(0, 80)}); ${model === models.at(-1) ? "no fallback left" : "trying fallback"}`);
    }
  }
  throw last;
}

/** 768 dimensions to match the pgvector columns; the model must support the `dimensions` parameter (or be 768-dim). */
async function openaiEmbed(texts: string[]): Promise<number[][]> {
  if (!env.LLM_EMBED_MODEL) throw new Error("LLM_EMBED_MODEL is not set");
  const res = await call("/embeddings", { model: env.LLM_EMBED_MODEL, input: texts, dimensions: 768 });
  const out = ((res.data ?? []) as { index: number; embedding: number[] }[])
    .sort((a, b) => a.index - b.index).map((d) => normalize(d.embedding));
  if (out.some((v) => v.length !== 768)) throw new Error(`LLM_EMBED_MODEL returned ${out[0]?.length}-dim vectors; 768 needed`);
  return out;
}
