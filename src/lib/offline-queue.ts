/**
 * Browser-only queue for bill uploads made while offline (weak shop-counter networks). Files are kept in
 * IndexedDB and sent when the connection comes back. Every call is wrapped: private mode or blocked storage
 * simply means no queue, never a crash. Used by /app (and later /janai).
 */
/** scope keeps queues apart: "app" for the owner's own uploads, "janai:<businessId>" for a JanAI Café visit. */
export type QueuedUpload = { id: string; name: string; type: string; lang: string; at: number; blob: Blob; scope?: string };

const DB = "lekha-offline", STORE = "uploads";

function open(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const r = fn(db.transaction(STORE, mode).objectStore(STORE));
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

export async function enqueue(file: File, lang: string, scope = "app"): Promise<boolean> {
  const item: QueuedUpload = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: file.name, type: file.type, lang, at: Date.now(), blob: file, scope };
  return (await tx("readwrite", (s) => s.put(item))) !== null;
}

export const queued = async (scope = "app") =>
  ((await tx<QueuedUpload[]>("readonly", (s) => s.getAll() as IDBRequest<QueuedUpload[]>)) ?? []).filter((q) => (q.scope ?? "app") === scope);
const remove = (id: string) => tx("readwrite", (s) => s.delete(id));

/**
 * Sends what is waiting in a scope, oldest first. Stops (and keeps the rest) on a network failure, a server error,
 * or a 401/403 (e.g. the JanAI visit pass expired — the owner must enter their PIN again). Returns how many went.
 */
const running = new Set<string>();
export async function flush(send: (fd: FormData) => Promise<Response>, scope = "app"): Promise<number> {
  // One sync per queue at a time: "online" can fire twice, and two syncs would send the same bill twice.
  if (running.has(scope)) return 0;
  running.add(scope);
  try { return await sendAll(send, scope); } finally { running.delete(scope); }
}

async function sendAll(send: (fd: FormData) => Promise<Response>, scope: string): Promise<number> {
  let sent = 0;
  for (const q of (await queued(scope)).sort((a, b) => a.at - b.at)) {
    const fd = new FormData();
    fd.set("file", new File([q.blob], q.name, { type: q.type }));
    fd.set("lang", q.lang);
    fd.set("queuedAt", new Date(q.at).toISOString());
    try {
      const r = await send(fd);
      if (!r.ok && (r.status >= 500 || r.status === 401 || r.status === 403)) break;
    } catch { break; }
    await remove(q.id);
    sent++;
  }
  return sent;
}
