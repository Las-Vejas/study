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
  if (online && !pending) return null;
  return (
    <div
      role="status"
      className="arrive fixed inset-x-[22px] bottom-[calc(88px+env(safe-area-inset-bottom))] z-9 flex items-start gap-2.5 rounded-[20px] bg-field-raised px-4 py-3 text-field-ink shadow-field-float ring-1 ring-field-line md:right-auto md:bottom-7 md:left-7 md:max-w-[420px]"
    >
      {online ? <CloudUploadIcon className="mt-0.5 size-[18px] shrink-0" /> : <WifiOffIcon className="mt-0.5 size-[18px] shrink-0" />}
      <p>
        {online
          ? `Syncing ${pending} change${pending === 1 ? "" : "s"} made offline…`
          : `You're offline. The timer, sessions, questions and quiz answers still work and sync later.${pending > 0 ? ` ${pending} change${pending === 1 ? "" : "s"} waiting.` : ""}`}
      </p>
    </div>
  );
}
