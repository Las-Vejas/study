"use client";

import { useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api, ClientApiError } from "@/lib/client-api";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const WEEKDAY = [1, 2, 3, 4, 5, 6, 0];

type Window = { weekday: number; start: string; end: string };

/** Weekly free-time windows that Claude plans revision into. */
export function AvailabilityEditor({ initial, timeZone }: { initial: Window[]; timeZone: string }) {
  const [windows, setWindows] = useState<Window[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ windows: Window[] }>("/api/settings/availability", { method: "PUT", body: { windows } });
      setWindows(r.windows);
      toast.success("Availability saved");
    } catch (err) {
      setError(err instanceof ClientApiError && err.fields ? Object.values(err.fields)[0] : err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  const update = (i: number, patch: Partial<Window>) => setWindows((w) => w.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Availability</CardTitle>
        <CardDescription>When you are free to study each week ({timeZone}). Claude plans revision blocks inside these windows.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {WEEKDAY.map((wd, di) => {
          const rows = windows.map((w, i) => ({ w, i })).filter(({ w }) => w.weekday === wd);
          return (
            <div key={wd} className="grid gap-2 sm:grid-cols-[7rem_1fr] sm:items-start">
              <span className="pt-2">{DAYS[di]}</span>
              <div className="flex flex-wrap items-center gap-2">
                {rows.map(({ w, i }) => (
                  <span key={i} className="flex items-center gap-1 h-10 rounded-lg bg-muted px-2">
                    <input aria-label={`${DAYS[di]} start`} type="time" value={w.start} onChange={(e) => update(i, { start: e.target.value })} className="bg-transparent px-1" />
                    to
                    <input aria-label={`${DAYS[di]} end`} type="time" value={w.end} onChange={(e) => update(i, { end: e.target.value })} className="bg-transparent px-1" />
                    <button type="button" aria-label="Remove" className="px-1 text-muted-foreground hover:text-foreground" onClick={() => setWindows((x) => x.filter((_, j) => j !== i))}>
                      <XIcon aria-hidden />
                    </button>
                  </span>
                ))}
                <Button type="button" size="sm" variant="ghost" onClick={() => setWindows((x) => [...x, { weekday: wd, start: "16:00", end: "18:00" }])}>
                  <PlusIcon /> Add
                </Button>
              </div>
            </div>
          );
        })}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div>
          <Button variant="outline" onClick={save} disabled={busy}>
            Save availability
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
