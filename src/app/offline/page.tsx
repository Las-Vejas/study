import type { Metadata } from "next";
import Link from "next/link";
import { WifiOffIcon } from "lucide-react";

export const metadata: Metadata = { title: "Offline" };

/** Shown by the service worker for pages that were never opened while online. */
export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <WifiOffIcon className="size-10 text-muted-foreground" />
      <h1 className="text-2xl font-semibold">You&apos;re offline</h1>
      <p className="text-sm text-muted-foreground">
        This page hasn&apos;t been opened on this device yet. Today, the timer and the calendar work offline once you have opened them, and so do files you
        have viewed recently. New sessions, logged questions and quiz answers are saved on this device and sync when you reconnect.
      </p>
      <p className="text-sm text-muted-foreground">The Claude inbox, uploads and the admin pages need a connection.</p>
      <Link href="/" className="text-sm font-medium text-primary-text underline">
        Try again
      </Link>
    </main>
  );
}
