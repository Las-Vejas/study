// Writes made while offline wait here and are replayed in order when the
// connection returns. Every queued request carries a client-generated id, so
// the server ignores a replay it has already applied (e.g. when the tab closed
// between the server saving and the queue removing the entry).

export interface QueuedWrite {
  /** The clientId sent in the body; also the queue key. */
  id: string;
  url: string;
  method: "POST" | "PUT" | "PATCH";
  body: Record<string, unknown>;
  /** Shown to the user, e.g. "Study session". */
  label: string;
  /** Timer actions are replayed against the server's timer and may conflict. */
  kind?: "timer";
  createdAt: number;
}

export interface QueueStore {
  all(): Promise<QueuedWrite[]>;
  put(write: QueuedWrite): Promise<void>;
  remove(id: string): Promise<void>;
}

/** Sends one write. Resolves with the HTTP status; rejects on a network error. */
export type Sender = (write: QueuedWrite) => Promise<{ status: number; error?: string }>;

export interface ReplayResult {
  synced: number;
  /** Refused by the server (validation, conflict): dropped, and the user is told. */
  rejected: { label: string; status: number; error: string; kind?: "timer" }[];
  remaining: number;
}

/** 5xx, timeouts and rate limits are worth retrying later; other 4xx never succeed. */
function retryable(status: number) {
  return status >= 500 || status === 408 || status === 429;
}

export async function replayQueue(store: QueueStore, send: Sender): Promise<ReplayResult> {
  const writes = (await store.all()).sort((a, b) => a.createdAt - b.createdAt);
  const result: ReplayResult = { synced: 0, rejected: [], remaining: 0 };
  // Once the server refuses a timer change (the timer changed elsewhere), the
  // later offline timer changes built on it are dropped too: the server wins.
  let timerChainBroken = false;
  for (let i = 0; i < writes.length; i++) {
    const w = writes[i];
    if (w.kind === "timer" && timerChainBroken) {
      await store.remove(w.id);
      continue;
    }
    let res: { status: number; error?: string };
    try {
      res = await send(w);
    } catch {
      result.remaining = writes.length - i;
      return result; // still offline
    }
    if (res.status < 400) {
      await store.remove(w.id);
      result.synced += 1;
    } else if (retryable(res.status)) {
      result.remaining = writes.length - i;
      return result;
    } else {
      await store.remove(w.id);
      result.rejected.push({ label: w.label, status: res.status, error: res.error ?? `HTTP ${res.status}`, kind: w.kind });
      if (w.kind === "timer") timerChainBroken = true;
    }
  }
  return result;
}

/** In-memory store, for tests and browsers without IndexedDB. */
export function memoryStore(initial: QueuedWrite[] = []): QueueStore & { items: Map<string, QueuedWrite> } {
  const items = new Map(initial.map((w) => [w.id, w]));
  return {
    items,
    all: async () => [...items.values()],
    put: async (w) => void items.set(w.id, w),
    remove: async (id) => void items.delete(id),
  };
}
