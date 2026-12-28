"use client";

import { refreshIfOnline } from "@/lib/safe-refresh";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCatalog } from "@/components/catalog-context";
import { SubjectTopicPicker } from "@/components/subject-topic-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUser } from "@/components/user-context";
import { api, ClientApiError } from "@/lib/client-api";
import { fromLocalInput, toLocalInput } from "@/lib/datetime-input";
import { newClientId, submitOrQueue } from "@/lib/offline-client";

export interface SessionRow {
  id: string;
  subjectId: string;
  topicId: string | null;
  studyBlockId: string | null;
  startedAt: string;
  endedAt: string;
  focusedSeconds: number;
  pomodoros: number;
  mode: string | null;
  origin: string;
  note: string | null;
  subject: { id: string; name: string; colour: string | null };
  topic: { id: string; number: number; name: string } | null;
}

/** Add a study session by hand, or edit one. */
export function SessionDialog({
  open,
  onOpenChange,
  session,
  defaults,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session?: SessionRow | null;
  defaults?: { subjectId?: string; topicId?: string | null; studyBlockId?: string | null; startedAt?: string; minutes?: number };
}) {
  const user = useUser();
  const catalog = useCatalog();
  const router = useRouter();
  const tz = user.timeZone;
  const [tags, setTags] = useState({
    subjectId: session?.subjectId ?? defaults?.subjectId ?? catalog[0]?.id ?? "",
    topicId: session?.topicId ?? defaults?.topicId ?? null,
  });
  const [initial] = useState(() => {
    const minutes = defaults?.minutes ?? 30;
    const startedAt = session?.startedAt ?? defaults?.startedAt ?? new Date(Date.now() - minutes * 60_000).toISOString();
    const endedAt = session?.endedAt ?? new Date(new Date(startedAt).getTime() + minutes * 60_000).toISOString();
    return { start: toLocalInput(startedAt, tz), end: toLocalInput(endedAt, tz) };
  });
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const [focused, setFocused] = useState(session ? String(Math.round(session.focusedSeconds / 60)) : "");
  const [note, setNote] = useState(session?.note ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const s = fromLocalInput(start, tz);
    const en = fromLocalInput(end, tz);
    if (!s || !en) return setErrors({ startedAt: "Enter a start and end time" });
    const body = {
      subjectId: tags.subjectId,
      topicId: tags.topicId,
      startedAt: s.toISOString(),
      endedAt: en.toISOString(),
      ...(focused.trim() ? { focusedMinutes: Number(focused) } : {}),
      note: note.trim() || null,
    };
    setSaving(true);
    try {
      if (session) {
        await api(`/api/sessions/${session.id}`, { method: "PATCH", body });
        toast.success("Session updated");
      } else {
        const r = await submitOrQueue("/api/sessions", {
          ...body,
          studyBlockId: defaults?.studyBlockId ?? null,
          clientId: newClientId(),
        }, "Study session");
        toast.success(r.queued ? "Saved offline. It will sync when you're back online." : "Session added");
      }
      onOpenChange(false);
      refreshIfOnline(router);
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) setErrors(err.fields);
      else toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={save} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{session ? "Edit session" : "Add a study session"}</DialogTitle>
            <DialogDescription>Times are in {tz}. Focused minutes default to the whole time.</DialogDescription>
          </DialogHeader>
          <SubjectTopicPicker idPrefix="session" subjectId={tags.subjectId} topicId={tags.topicId} onChange={setTags} />
          {errors.subjectId && <p className="text-sm text-destructive">{errors.subjectId}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="session-start">Start</Label>
              <Input id="session-start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} required />
              {errors.startedAt && <p className="text-sm text-destructive">{errors.startedAt}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="session-end">End</Label>
              <Input id="session-end" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} required />
              {errors.endedAt && <p className="text-sm text-destructive">{errors.endedAt}</p>}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="session-focused">Focused minutes (optional)</Label>
            <Input id="session-focused" inputMode="numeric" value={focused} onChange={(e) => setFocused(e.target.value)} placeholder="Whole time" />
            {errors.focusedMinutes && <p className="text-sm text-destructive">{errors.focusedMinutes}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="session-note">Note</Label>
            <Textarea id="session-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !tags.subjectId}>
              {session ? "Save" : "Add session"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
