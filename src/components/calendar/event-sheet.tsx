"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlayIcon } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useUser } from "@/components/user-context";
import { BLOCK_STATUS_LABELS, type CalendarEvent } from "@/lib/calendar-ui";
import { api } from "@/lib/client-api";
import { formatTime } from "@/lib/datetime-input";
import { countdown, TEST_KIND_LABELS } from "@/lib/grades";
import { formatDuration } from "@/lib/timer";
import { formatDate } from "@/lib/timezone";
import { BlockDialog } from "./block-dialog";

export function EventSheet({ event, onClose, onChanged }: { event: CalendarEvent | null; onClose: () => void; onChanged: () => void }) {
  const { timeZone: tz } = useUser();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  async function act(fn: () => Promise<unknown>, message: string) {
    setBusy(true);
    try {
      await fn();
      toast.success(message);
      onChanged();
      router.refresh();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const b = event?.type === "block" ? event.block : null;
  const t = event?.type === "test" ? event.test : null;

  return (
    <>
      <Sheet open={!!event && !editing} onOpenChange={(o) => !o && onClose()}>
        <SheetContent className="w-full sm:max-w-md">
          {event && (
            <>
              <SheetHeader>
                <SheetTitle>{b ? `${b.subject.name}${b.topic ? ` · ${b.topic.name}` : ""}` : t?.title}</SheetTitle>
                <SheetDescription>
                  {formatDate(event.startsAt, tz)}, {formatTime(event.startsAt, tz)}–{formatTime(event.endsAt, tz)}
                </SheetDescription>
              </SheetHeader>
              <div className="grid gap-4 px-4 pb-4 text-sm">
                {b && (
                  <>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={b.status === "DONE" ? "default" : "outline"}>{BLOCK_STATUS_LABELS[b.status]}</Badge>
                      {b.manualStatus && <Badge variant="outline">Set by hand</Badge>}
                      {b.seriesId && <Badge variant="outline">Weekly</Badge>}
                      {b.test && <Badge variant="outline">For {b.test.title}</Badge>}
                    </div>
                    {!b.proposed && (
                      <div>
                        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                          <span>Studied {formatDuration(b.actualSeconds)}</span>
                          <span>Planned {formatDuration(b.plannedSeconds)}</span>
                        </div>
                        <Progress value={Math.min(100, (b.actualSeconds / Math.max(1, b.plannedSeconds)) * 100)} aria-label="Planned vs actual" />
                      </div>
                    )}
                    {b.notes && <p className="whitespace-pre-wrap">{b.notes}</p>}
                    {b.proposed ? (
                      <p className="text-muted-foreground">
                        Proposed by Claude.{" "}
                        <Link className="underline" href={`/calendar/plans/${b.planId}`}>
                          Review the plan
                        </Link>
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <Button asChild>
                          <Link href={`/timer?block=${b.id}`}>
                            <PlayIcon /> Start timer
                          </Link>
                        </Button>
                        <Button variant="outline" disabled={busy} onClick={() => setEditing(true)}>
                          Edit
                        </Button>
                      </div>
                    )}
                    {!b.proposed && (
                      <div className="flex flex-wrap gap-2 border-t pt-3">
                        <span className="w-full text-xs text-muted-foreground">Set the status by hand</span>
                        {(["DONE", "PARTLY_DONE", "SKIPPED"] as const).map((s) => (
                          <Button
                            key={s}
                            size="sm"
                            variant={b.manualStatus === s ? "default" : "outline"}
                            disabled={busy}
                            onClick={() => act(() => api(`/api/blocks/${b.id}`, { method: "PATCH", body: { status: s } }), `Marked ${BLOCK_STATUS_LABELS[s].toLowerCase()}`)}
                          >
                            {BLOCK_STATUS_LABELS[s]}
                          </Button>
                        ))}
                        {b.manualStatus && (
                          <Button size="sm" variant="ghost" disabled={busy} onClick={() => act(() => api(`/api/blocks/${b.id}`, { method: "PATCH", body: { status: null } }), "Status from sessions")}>
                            Automatic
                          </Button>
                        )}
                      </div>
                    )}
                    {!b.proposed && (
                      <div className="flex flex-wrap gap-2 border-t pt-3">
                        <Button size="sm" variant="ghost" className="text-destructive" disabled={busy} onClick={() => act(() => api(`/api/blocks/${b.id}?scope=one`, { method: "DELETE" }), "Block deleted")}>
                          Delete
                        </Button>
                        {b.seriesId && (
                          <Button size="sm" variant="ghost" className="text-destructive" disabled={busy} onClick={() => act(() => api(`/api/blocks/${b.id}?scope=following`, { method: "DELETE" }), "Blocks deleted")}>
                            Delete this and later
                          </Button>
                        )}
                      </div>
                    )}
                  </>
                )}
                {t && (
                  <>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">{TEST_KIND_LABELS[t.kind]}</Badge>
                      <Badge variant="outline">{t.subject.name}</Badge>
                      <Badge>{t.status === "completed" ? `${Math.round(t.totals.percent ?? 0)}%${t.totals.grade ? ` · ${t.totals.grade}` : ""}` : countdown(t.startsAt)}</Badge>
                    </div>
                    {t.location && <p>📍 {t.location}</p>}
                    {(t.papers.length > 0 || t.topics.length > 0) && (
                      <p className="text-muted-foreground">
                        {t.papers.map((p) => p.code).join(", ")}
                        {t.papers.length > 0 && t.topics.length > 0 && " · "}
                        {t.topics.map((x) => x.name).join(", ")}
                      </p>
                    )}
                    <Button asChild>
                      <Link href={`/tests/${t.id}`}>Open test</Link>
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      {editing && b && (
        <BlockDialog
          open
          block={b}
          onOpenChange={(o) => {
            if (!o) {
              setEditing(false);
              onClose();
            }
          }}
          onSaved={onChanged}
        />
      )}
    </>
  );
}
