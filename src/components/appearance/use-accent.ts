"use client";

import { useCallback, useSyncExternalStore } from "react";
import { ACCENT_STORAGE_KEY, DEFAULT_ACCENT, applyAccent, isAccent, type AccentId } from "@/lib/accent";

const listeners = new Set<() => void>();

function read(): AccentId {
  try {
    const v = localStorage.getItem(ACCENT_STORAGE_KEY);
    return isAccent(v) ? v : DEFAULT_ACCENT;
  } catch {
    return DEFAULT_ACCENT;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // Keep other tabs in step.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== ACCENT_STORAGE_KEY) return;
    applyAccent(read());
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** The user's accent colour, saved on this device. Shared by every component that uses it. */
export function useAccent(): [AccentId, (id: AccentId) => void] {
  const accent = useSyncExternalStore(subscribe, read, () => DEFAULT_ACCENT);
  const setAccent = useCallback((id: AccentId) => {
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, id);
    } catch {
      // Private mode: still apply for this page view.
    }
    applyAccent(id);
    listeners.forEach((l) => l());
  }, []);
  return [accent, setAccent];
}
