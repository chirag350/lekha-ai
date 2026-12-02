/**
 * Browser-only queue for bill uploads made while offline (weak shop-counter networks). Files are kept in
 * IndexedDB and sent when the connection comes back. Every call is wrapped: private mode or blocked storage
 * simply means no queue, never a crash. Used by /app (and later /janai).
 */
export type QueuedUpload = { id: string; name: string; type: string; lang: string; at: number; blob: Blob };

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

export async function enqueue(file: File, lang: string): Promise<boolean> {
  const item: QueuedUpload = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: file.name, type: file.type, lang, at: Date.now(), blob: file };
  return (await tx("readwrite", (s) => s.put(item))) !== null;
}

export const queued = async () => (await tx<QueuedUpload[]>("readonly", (s) => s.getAll() as IDBRequest<QueuedUpload[]>)) ?? [];
const remove = (id: string) => tx("readwrite", (s) => s.delete(id));

/** Sends what is waiting, oldest first. Stops at the first network failure and keeps the rest. Returns how many went. */
export async function flush(send: (fd: FormData) => Promise<Response>): Promise<number> {
  let sent = 0;
  for (const q of (await queued()).sort((a, b) => a.at - b.at)) {
    const fd = new FormData();
    fd.set("file", new File([q.blob], q.name, { type: q.type }));
    fd.set("lang", q.lang);
    try {
      const r = await send(fd);
      if (!r.ok && r.status >= 500) break;
    } catch { break; }
    await remove(q.id);
    sent++;
  }
  return sent;
}
