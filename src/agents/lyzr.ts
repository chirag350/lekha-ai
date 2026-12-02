import { env } from "@/lib/env";

export class LyzrError extends Error {}

/** One chat turn with a Lyzr Studio agent. Reply text is in `response`. */
export async function lyzrChat(opts: { agentId: string; userId: string; sessionId: string; message: string; timeoutMs?: number }) {
  if (!env.LYZR_API_KEY) throw new LyzrError("LYZR_API_KEY is not set");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 25_000);
  try {
    const res = await fetch(`${env.LYZR_BASE_URL}/v3/inference/chat/`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.LYZR_API_KEY },
      body: JSON.stringify({ user_id: opts.userId, agent_id: opts.agentId, session_id: opts.sessionId, message: opts.message }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new LyzrError(`Lyzr ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = (await res.json()) as { response?: unknown };
    if (typeof data.response !== "string") throw new LyzrError("Lyzr reply had no text");
    return data.response;
  } finally {
    clearTimeout(timer);
  }
}

/** Pulls the first JSON object out of a model reply (handles ```json fences and chatter). */
export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1] : text;
  const start = body.search(/[[{]/);
  if (start < 0) throw new Error("No JSON in reply");
  const open = body[start], close = open === "{" ? "}" : "]";
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < body.length; i++) {
    const c = body[i];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === open) depth++;
    else if (c === close && --depth === 0) return JSON.parse(body.slice(start, i + 1));
  }
  throw new Error("Unclosed JSON in reply");
}
