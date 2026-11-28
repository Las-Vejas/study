"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CloudUploadIcon, WifiOffIcon } from "lucide-react";
import { QUEUE_EVENT } from "@/lib/idb-queue";
import { pendingCount } from "@/lib/offline-client";

function subscribe(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
}

/** Says what still works while the device is offline. */
export function OfflineBanner() {
  const online = useOnline();
  const [pending, setPending] = useState(0);
  useEffect(() => {
    const update = () => void pendingCount().then(setPending);
    update();
    window.addEventListener(QUEUE_EVENT, update);
    return () => window.removeEventListener(QUEUE_EVENT, update);
  }, []);
  if (online) {
    if (!pending) return null;
    return (
      <div role="status" className="sticky top-14 z-20 flex items-center gap-2 border-b bg-muted px-4 py-2 text-sm md:top-0">
        <CloudUploadIcon className="size-4" /> Syncing {pending} change{pending === 1 ? "" : "s"} made offline…
      </div>
    );
  }
  return (
    <div role="status" className="sticky top-14 z-20 flex items-start gap-2 border-b bg-amber-50 px-4 py-2 text-sm text-amber-900 md:top-0 dark:bg-amber-950 dark:text-amber-100">
      <WifiOffIcon className="mt-0.5 size-4 shrink-0" />
      <p>
        You&apos;re offline. The timer keeps running, and new sessions, logged questions and quiz answers are saved on this device and sync
        when you reconnect. The Claude inbox, uploads and admin need a connection.
        {pending > 0 && ` ${pending} change${pending === 1 ? "" : "s"} waiting to sync.`}
      </p>
    </div>
  );
}
