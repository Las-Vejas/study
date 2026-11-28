import { describe, expect, it } from "vitest";
import { memoryStore, replayQueue, type QueuedWrite, type Sender } from "@/lib/offline-queue";

const w = (id: string, t: number, extra: Partial<QueuedWrite> = {}): QueuedWrite => ({
  id,
  url: "/api/sessions",
  method: "POST",
  body: { clientId: id },
  label: "Study session",
  createdAt: t,
  ...extra,
});

/** A fake server that, like the real one, ignores a clientId it has seen. */
function fakeServer() {
  const saved = new Map<string, number>();
  const send: Sender = async (write) => {
    const id = String(write.body.clientId);
    if (!saved.has(id)) saved.set(id, 1);
    return { status: 201 };
  };
  return { saved, send };
}

describe("offline queue replay", () => {
  it("sends writes oldest first and empties the queue", async () => {
    const store = memoryStore([w("b", 2), w("a", 1)]);
    const order: string[] = [];
    const r = await replayQueue(store, async (x) => (order.push(x.id), { status: 201 }));
    expect(order).toEqual(["a", "b"]);
    expect(r).toEqual({ synced: 2, rejected: [], remaining: 0 });
    expect(store.items.size).toBe(0);
  });

  it("is idempotent: replaying an entry the server already saved creates nothing new", async () => {
    const server = fakeServer();
    // The first replay reached the server but the tab closed before the entry was removed.
    await server.send(w("a", 1));
    const store = memoryStore([w("a", 1), w("b", 2)]);
    await replayQueue(store, server.send);
    await replayQueue(store, server.send);
    expect([...server.saved.keys()].sort()).toEqual(["a", "b"]);
    expect(server.saved.get("a")).toBe(1);
  });

  it("stops at a network error and keeps the rest for later", async () => {
    const store = memoryStore([w("a", 1), w("b", 2), w("c", 3)]);
    let calls = 0;
    const r = await replayQueue(store, async () => {
      calls += 1;
      if (calls === 2) throw new TypeError("Failed to fetch");
      return { status: 201 };
    });
    expect(r).toEqual({ synced: 1, rejected: [], remaining: 2 });
    expect([...store.items.keys()]).toEqual(["b", "c"]);
  });

  it("keeps server errors for a retry but drops writes the server refuses", async () => {
    const store = memoryStore([w("a", 1), w("t", 2, { kind: "timer", label: "Pause timer" }), w("c", 3)]);
    const r = await replayQueue(store, async (x) => (x.id === "t" ? { status: 409, error: "Changed on another device" } : { status: 201 }));
    expect(r.synced).toBe(2);
    expect(r.rejected).toEqual([{ label: "Pause timer", status: 409, error: "Changed on another device", kind: "timer" }]);
    expect(store.items.size).toBe(0);

    const store2 = memoryStore([w("a", 1), w("b", 2)]);
    const r2 = await replayQueue(store2, async (x) => (x.id === "a" ? { status: 503 } : { status: 201 }));
    expect(r2).toEqual({ synced: 0, rejected: [], remaining: 2 });
  });

  it("drops later offline timer changes once the server refused one (server wins)", async () => {
    const store = memoryStore([
      w("start", 1, { kind: "timer", label: "Start timer" }),
      w("pause", 2, { kind: "timer", label: "Timer change" }),
      w("session", 3),
      w("stop", 4, { kind: "timer", label: "Study session" }),
    ]);
    const sent: string[] = [];
    const r = await replayQueue(store, async (x) => (sent.push(x.id), x.id === "start" ? { status: 409, error: "A timer is already running" } : { status: 201 }));
    expect(sent).toEqual(["start", "session"]);
    expect(r.synced).toBe(1);
    expect(r.rejected).toHaveLength(1);
    expect(store.items.size).toBe(0);
  });
});
