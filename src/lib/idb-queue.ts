// IndexedDB storage for the offline queue (one object store keyed by id).
import { memoryStore, type QueuedWrite, type QueueStore } from "./offline-queue";

const DB_NAME = "study-tracker";
const STORE = "outbox";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
      }),
  );
}

let fallback: QueueStore | null = null;

export function queueStore(): QueueStore {
  if (typeof indexedDB === "undefined") return (fallback ??= memoryStore());
  return {
    all: () => run<QueuedWrite[]>("readonly", (s) => s.getAll() as IDBRequest<QueuedWrite[]>),
    put: (w) => run("readwrite", (s) => s.put(w)).then(() => {}),
    remove: (id) => run("readwrite", (s) => s.delete(id)).then(() => {}),
  };
}

/** Lets the UI show "N changes waiting to sync". */
export const QUEUE_EVENT = "study-tracker:queue";
export function notifyQueueChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(QUEUE_EVENT));
}

/** Asks <SyncManager> to replay now (used right after queueing while online). */
export const SYNC_EVENT = "study-tracker:sync-now";
export function requestSync() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(SYNC_EVENT));
}
