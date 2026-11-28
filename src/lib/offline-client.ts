// Writes that should survive going offline: tried right away when online,
// otherwise (or on a network error) saved to the IndexedDB outbox and replayed
// later by <SyncManager>. Each write carries a clientId so replays are safe.
import { api } from "./client-api";
import { notifyQueueChanged, queueStore, requestSync } from "./idb-queue";
import type { QueuedWrite } from "./offline-queue";

/** A random id the server uses to ignore replays of the same create. */
export function newClientId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function isNetworkError(err: unknown) {
  return err instanceof TypeError;
}

export async function enqueue(write: Omit<QueuedWrite, "createdAt" | "id"> & { id?: string }) {
  const id = write.id ?? String(write.body.clientId ?? newClientId());
  await queueStore().put({ ...write, id, body: { ...write.body, clientId: write.body.clientId ?? id }, createdAt: Date.now() });
  notifyQueueChanged();
  if (typeof navigator !== "undefined" && navigator.onLine) requestSync();
}

export async function submitOrQueue<T = unknown>(
  url: string,
  body: Record<string, unknown>,
  label: string,
  method: "POST" | "PUT" = "POST",
): Promise<{ queued: boolean; result?: T }> {
  const withId = { ...body, clientId: body.clientId ?? newClientId() };
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    await enqueue({ url, method, body: withId, label });
    return { queued: true };
  }
  try {
    return { queued: false, result: await api<T>(url, { method, body: withId }) };
  } catch (err) {
    if (!isNetworkError(err)) throw err;
    await enqueue({ url, method, body: withId, label });
    return { queued: true };
  }
}

export async function pendingCount(): Promise<number> {
  try {
    return (await queueStore().all()).length;
  } catch {
    return 0;
  }
}
