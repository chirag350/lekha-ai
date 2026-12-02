import { createClient } from "@supabase/supabase-js";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";

const LOCAL = path.join(process.cwd(), "storage");
const supa = () => (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY ? createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY) : null);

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
