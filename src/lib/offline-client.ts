// Writes that should survive going offline. (The IndexedDB queue is added on top of this.)
import { api } from "./client-api";

/** A random id the server uses to ignore replays of the same create. */
export function newClientId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function submitOrQueue<T = unknown>(url: string, body: Record<string, unknown>, _label: string): Promise<{ queued: boolean; result?: T }> {
  return { queued: false, result: await api<T>(url, { body }) };
}
