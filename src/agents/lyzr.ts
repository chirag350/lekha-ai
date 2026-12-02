import { env } from "@/lib/env";

export class LyzrError extends Error {}

/** One chat turn with a Lyzr Studio agent. Reply text is in `response`. */
export async function lyzrChat(opts: { agentId: string; userId: string; sessionId: string; message: string; timeoutMs?: number; assets?: string[] }) {
  if (!env.LYZR_API_KEY) throw new LyzrError("LYZR_API_KEY is not set");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 25_000);
  try {
    const res = await fetch(`${env.LYZR_BASE_URL}/v3/inference/chat/`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.LYZR_API_KEY },
      body: JSON.stringify({ user_id: opts.userId, agent_id: opts.agentId, session_id: opts.sessionId, message: opts.message, ...(opts.assets?.length ? { assets: opts.assets } : {}) }),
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

/** Our uploads are named with this prefix, so the sweep never touches other files in the Lyzr account. */
const UPLOAD_PREFIX = "lekha-bill-";

/** Uploads a file for an agent to see (attach it with lyzrChat's `assets`). Lyzr gives PDFs to the model as text only, so send images. */
export async function lyzrUpload(file: { bytes: Buffer; mime: string }): Promise<string> {
  if (!env.LYZR_API_KEY) throw new LyzrError("LYZR_API_KEY is not set");
  const form = new FormData();
  const ext = file.mime.split("/")[1]?.split(";")[0] || "bin";
  form.append("files", new Blob([new Uint8Array(file.bytes)], { type: file.mime }), `${UPLOAD_PREFIX}${crypto.randomUUID()}.${ext}`);
  const res = await fetch(`${env.LYZR_BASE_URL}/v3/assets/upload`, {
    method: "POST", headers: { "x-api-key": env.LYZR_API_KEY }, body: form, signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new LyzrError(`Lyzr upload ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const id = ((await res.json()) as { results?: { success?: boolean; asset_id?: string }[] }).results?.[0];
  if (!id?.success || !id.asset_id) throw new LyzrError("Lyzr upload returned no asset");
  return id.asset_id;
}

/** Deletes an uploaded file. Bills carry GSTINs and amounts, so nothing is left on Lyzr after it is read. */
export async function lyzrDeleteAsset(assetId: string) {
  await fetch(`${env.LYZR_BASE_URL}/v3/assets/${assetId}`, {
    method: "DELETE", headers: { "x-api-key": env.LYZR_API_KEY ?? "" }, signal: AbortSignal.timeout(10_000),
  }).catch((e) => console.error("lyzr asset delete", assetId, e));
}

/**
 * Backstop for the scheduler: deletes our uploads older than `minutes` (normally each is deleted seconds after it is
 * read; this catches any left behind if a process stopped first).
 */
export async function lyzrSweepUploads(minutes = 10): Promise<number> {
  if (!env.LYZR_API_KEY) return 0;
  const res = await fetch(`${env.LYZR_BASE_URL}/v3/assets/?limit=100`, { headers: { "x-api-key": env.LYZR_API_KEY }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new LyzrError(`Lyzr assets ${res.status}`);
  const { assets = [] } = (await res.json()) as { assets?: { asset_id: string; file_name?: string; created_at?: string }[] };
  const cutoff = Date.now() - minutes * 60_000;
  const old = assets.filter((a) => a.file_name?.startsWith(UPLOAD_PREFIX) && a.created_at && Date.parse(`${a.created_at.replace(/Z$/, "")}Z`) < cutoff);
  for (const a of old) await lyzrDeleteAsset(a.asset_id);
  return old.length;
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
