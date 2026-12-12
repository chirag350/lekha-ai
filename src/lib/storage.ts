import { createClient } from "@supabase/supabase-js";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";

const LOCAL = path.join(process.cwd(), "storage");
const supa = () =>
  env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
        global: {
          fetch: (input, init) => {
            const timeout = AbortSignal.timeout(15_000);
            const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
            return fetch(input, { ...init, signal });
          },
        },
      })
    : null;

export async function putFile(key: string, bytes: Buffer, mime: string): Promise<string> {
  const s = supa();
  if (s) {
    const { error } = await s.storage.from(env.SUPABASE_BUCKET).upload(key, bytes, { contentType: mime, upsert: true });
    if (error) throw error;
  } else {
    await mkdir(path.dirname(path.join(LOCAL, safe(key))), { recursive: true });
    await writeFile(path.join(LOCAL, safe(key)), bytes);
  }
  return key;
}

export async function getFile(key: string): Promise<Buffer> {
  const s = supa();
  if (s) {
    const { data, error } = await s.storage.from(env.SUPABASE_BUCKET).download(key);
    if (error) throw error;
    return Buffer.from(await data.arrayBuffer());
  }
  return readFile(path.join(LOCAL, safe(key)));
}

export async function deletePrefix(prefix: string) {
  const s = supa();
  if (s) {
    const { data } = await s.storage.from(env.SUPABASE_BUCKET).list(prefix, { limit: 1000 });
    if (data?.length) await s.storage.from(env.SUPABASE_BUCKET).remove(data.map((f) => `${prefix}/${f.name}`));
  } else {
    await rm(path.join(LOCAL, safe(prefix)), { recursive: true, force: true });
  }
}

function safe(key: string) {
  const norm = path.normalize(key);
  if (norm.startsWith("..") || path.isAbsolute(norm)) throw new Error("bad key");
  return norm;
}

/**
 * For demo data only: a failed upload (for example a storage key that was rotated) must not stop a demo reset halfway,
 * which would leave the demo businesses half deleted. The bill keeps its data; only its file is missing.
 */
export async function putDemoFile(key: string, bytes: Buffer, mime: string): Promise<boolean> {
  try { await putFile(key, bytes, mime); return true; }
  catch (e) { console.warn(`Demo file not stored (${key}): ${String((e as Error)?.message ?? e).slice(0, 120)}`); return false; }
}
