import type { Metadata } from "next";
import Link from "next/link";
import { FrontScreen } from "@/components/front-screen";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Offline" };

/** Shown by the service worker for pages that were never opened while online. */
export default function OfflinePage() {
  return (
    <FrontScreen narrow title="You're offline" detail="This page hasn't been opened on this device yet.">
      <p className="text-muted-foreground">
        Today, the timer and the calendar work offline once you have opened them, and so do files you have viewed recently. New sessions, logged questions and
        quiz answers are saved on this device and sync when you reconnect.
      </p>
      <p className="mt-3 text-muted-foreground">The Claude inbox, uploads and the admin pages need a connection.</p>
      <Button asChild size="lg" className="mt-6 w-full">
        <Link href="/">Try again</Link>
      </Button>
    </FrontScreen>
  );
}
