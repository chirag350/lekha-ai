import { GoogleGenAI } from "@google/genai";
import { env } from "@/lib/env";

let client: GoogleGenAI | null = null;
export function gemini(): GoogleGenAI {
  if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set");
  client ??= new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  return client;
}

export type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

/**
 * One Gemini call with a time limit. If the model is overloaded (429/503), retired (404) or too slow, it tries
 * each model in GEMINI_FALLBACK_MODEL (comma-separated) in turn, so a busy model on stage costs seconds, not minutes.
 */
export async function geminiGenerate(opts: {
  system: string;
  parts: Part[];
  jsonSchema?: unknown;
  temperature?: number;
  /** "vision" reads documents with GEMINI_VISION_MODEL (falls back to GEMINI_MODEL). */
  task?: "text" | "vision" | "draft";
}): Promise<string> {
  const primary = opts.task === "vision" ? env.GEMINI_VISION_MODEL ?? env.GEMINI_MODEL : env.GEMINI_MODEL;
  const fallbacks = (env.GEMINI_FALLBACK_MODEL ?? "").split(",").map((m) => m.trim());
  const models = [primary, ...fallbacks].filter((m, i, a): m is string => !!m && a.indexOf(m) === i);
  let last: unknown;
  for (const model of models) {
    try {
      const res = await gemini().models.generateContent({
        model,
        contents: [{ role: "user", parts: opts.parts }],
        config: {
          systemInstruction: opts.system,
          temperature: opts.temperature ?? 0.2,
          abortSignal: AbortSignal.timeout(env.GEMINI_TIMEOUT_MS),
          ...(opts.jsonSchema ? { responseMimeType: "application/json", responseJsonSchema: opts.jsonSchema } : {}),
        },
      });
      return res.text ?? "";
    } catch (e) {
      last = e;
      const msg = String(e);
      const retryable = /abort|timeout|"code":\s*(429|500|503|404)|UNAVAILABLE|RESOURCE_EXHAUSTED|NOT_FOUND/i.test(msg);
      if (!retryable) throw e;
      console.warn(`gemini ${model} failed (${msg.slice(0, 80)}); ${model === models.at(-1) ? "no fallback left" : "trying fallback"}`);
    }
  }
  throw last;
}

export async function geminiEmbed(texts: string[], task: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"): Promise<number[][]> {
  const res = await gemini().models.embedContent({
    model: env.GEMINI_EMBED_MODEL,
    contents: texts,
    config: { outputDimensionality: 768, taskType: task },
  });
  return (res.embeddings ?? []).map((e) => normalize(e.values ?? []));
}

export function normalize(v: number[]) {
  const n = Math.sqrt(v.reduce((a, b) => a + b * b, 0)) || 1;
  return v.map((x) => x / n);
}
