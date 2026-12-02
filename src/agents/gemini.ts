import { GoogleGenAI } from "@google/genai";
import { env } from "@/lib/env";

let client: GoogleGenAI | null = null;
export function gemini(): GoogleGenAI {
  if (!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set");
  client ??= new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  return client;
}

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

export async function geminiGenerate(opts: {
  system: string;
  parts: Part[];
  jsonSchema?: unknown;
  temperature?: number;
}): Promise<string> {
  const res = await gemini().models.generateContent({
    model: env.GEMINI_MODEL,
    contents: [{ role: "user", parts: opts.parts }],
    config: {
      systemInstruction: opts.system,
      temperature: opts.temperature ?? 0.2,
      ...(opts.jsonSchema ? { responseMimeType: "application/json", responseJsonSchema: opts.jsonSchema } : {}),
    },
  });
  return res.text ?? "";
}

export async function embed(texts: string[], task: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"): Promise<number[][]> {
  const res = await gemini().models.embedContent({
    model: env.GEMINI_EMBED_MODEL,
    contents: texts,
    config: { outputDimensionality: 768, taskType: task },
  });
  return (res.embeddings ?? []).map((e) => normalize(e.values ?? []));
}

function normalize(v: number[]) {
  const n = Math.sqrt(v.reduce((a, b) => a + b * b, 0)) || 1;
  return v.map((x) => x / n);
}
