"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { refreshIfOnline } from "@/lib/safe-refresh";

/** Fetches what is new in a connected app after the page has shown. A failure is saved and shown in Settings, so it stays quiet here. */
export function AutoSync({ from }: { from: "bracket" | "recall" }) {
  const router = useRouter();
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !navigator.onLine) return;
    started.current = true;
    api<{ added: number; updated?: number; removed?: number }>(`/api/${from}/sync`, { method: "POST" })
      .then((r) => {
        if (r.added + (r.updated ?? 0) + (r.removed ?? 0) > 0) refreshIfOnline(router);
      })
      .catch(() => {});
  }, [from, router]);
  return null;
}
