import { AsyncLocalStorage } from "node:async_hooks";
import type { ChatRow, Stage } from "@/channels/types";

/** Set while the web chat is waiting on a reply: the engine reports what it is really doing, and each saved message. */
export const progress = new AsyncLocalStorage<{ userId: string; stage: (s: Stage) => void; rows: (r: ChatRow[]) => void }>();

/** Called at the start of each slow step. Does nothing outside a web chat request. */
export const stage = (s: Stage) => progress.getStore()?.stage(s);

export function saved(userId: string, rows: { id: string; direction: "in" | "out"; body: unknown; createdAt: Date }[]) {
  const p = progress.getStore();
  if (p?.userId === userId) p.rows(rows.map((r) => ({ id: r.id, dir: r.direction, body: r.body as ChatRow["body"], at: r.createdAt.toISOString() })));
}
