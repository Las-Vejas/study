"use client";

import { useSyncExternalStore } from "react";
import { WifiOffIcon } from "lucide-react";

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
  if (online) return null;
  return (
    <div role="status" className="sticky top-14 z-20 flex items-start gap-2 border-b bg-amber-50 px-4 py-2 text-sm text-amber-900 md:top-0 dark:bg-amber-950 dark:text-amber-100">
      <WifiOffIcon className="mt-0.5 size-4 shrink-0" />
      <p>
        You&apos;re offline. The timer keeps running, and new sessions, logged questions and quiz answers are saved on this device and sync
        when you reconnect. The Claude inbox, uploads and admin need a connection.
      </p>
    </div>
  );
}
