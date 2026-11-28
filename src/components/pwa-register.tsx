"use client";

import { useEffect } from "react";

/**
 * Registers the service worker (public/sw.js) in production builds. In
 * development it would cache stale pages, so it is only used there when
 * NEXT_PUBLIC_SW_IN_DEV=true.
 */
export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_SW_IN_DEV !== "true") return;
    void navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}
