"use client";

import { useState } from "react";
import { CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/client-api";

/** Private iCal feed: shown once when created; regenerating breaks the old URL. */
export function CalendarFeedCard({ enabled: initialEnabled }: { enabled: boolean }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function regenerate() {
    setBusy(true);
    try {
      const r = await api<{ url: string }>("/api/settings/calendar-feed", { method: "POST" });
      setUrl(r.url);
      setEnabled(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create the feed");
    } finally {
      setBusy(false);
    }
  }
  async function disable() {
    setBusy(true);
    try {
      await api("/api/settings/calendar-feed", { method: "DELETE" });
      setEnabled(false);
      setUrl(null);
      toast.success("Calendar feed turned off");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Calendar feed</CardTitle>
        <CardDescription>
          A private, read-only link to show your tests and study blocks in Apple Calendar or Google Calendar (&quot;Subscribe to calendar&quot; / &quot;From URL&quot;). Anyone with the link can see them, so keep it to yourself.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {url && (
          <div className="grid gap-2">
            <p className="text-sm font-[550]">Copy this link now; it won&apos;t be shown again.</p>
            <div className="flex gap-2">
              <Input readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Calendar feed URL" />
              <Button
                variant="outline"
                size="icon"
                aria-label="Copy feed URL"
                onClick={async () => {
                  await navigator.clipboard.writeText(url);
                  toast.success("Copied");
                }}
              >
                <CopyIcon />
              </Button>
            </div>
          </div>
        )}
        <p className="text-sm text-muted-foreground">{enabled ? "The feed is on." : "The feed is off."}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={regenerate} disabled={busy}>
            {enabled ? "Make a new link" : "Turn on"}
          </Button>
          {enabled && (
            <Button variant="ghost" onClick={disable} disabled={busy}>
              Turn off
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
