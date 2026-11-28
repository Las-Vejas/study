"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { notifyQueueChanged, queueStore, SYNC_EVENT } from "@/lib/idb-queue";
import { replayQueue, type QueuedWrite } from "@/lib/offline-queue";

async function send(w: QueuedWrite) {
  const res = await fetch(w.url, { method: w.method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(w.body) });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, error: data.error as string | undefined };
}

/** Replays the offline outbox when the connection comes back (and on load). */
export function SyncManager({ onTimerConflict, onSynced }: { onTimerConflict?: () => void; onSynced?: () => void }) {
  const router = useRouter();
  const sync = useCallback(async () => {
    if (!navigator.onLine) return;
    const run = async () => {
      const r = await replayQueue(queueStore(), send);
      notifyQueueChanged();
      if (r.synced) {
        toast.success(`Synced ${r.synced} change${r.synced === 1 ? "" : "s"} made offline`);
        onSynced?.();
        router.refresh();
      }
      for (const x of r.rejected) {
        if (x.kind === "timer") {
          toast.warning("The timer was changed on another device while you were offline. The latest version from the server is shown.");
          onTimerConflict?.();
        } else toast.error(`${x.label} could not be saved: ${x.error}`);
      }
    };
    // One tab at a time.
    if (navigator.locks) await navigator.locks.request("study-tracker-sync", { ifAvailable: true }, (lock) => (lock ? run() : undefined));
    else await run();
  }, [router, onTimerConflict, onSynced]);

  useEffect(() => {
    void sync();
    window.addEventListener("online", sync);
    window.addEventListener(SYNC_EVENT, sync);
    const t = setInterval(sync, 60_000);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener(SYNC_EVENT, sync);
      clearInterval(t);
    };
  }, [sync]);
  return null;
}
