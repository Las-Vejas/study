"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useCatalog } from "@/components/catalog-context";
import { SubjectTopicPicker } from "@/components/subject-topic-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUser } from "@/components/user-context";
import type { BlockItem } from "@/lib/calendar-ui";
import { api, ClientApiError } from "@/lib/client-api";
import { fromLocalInput, toLocalInput } from "@/lib/datetime-input";

/** Create a study block (optionally weekly), or edit one. */
export function BlockDialog({
  open,
  onOpenChange,
  block,
  defaultStart,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  block?: BlockItem | null;
  defaultStart?: string;
  onSaved: () => void;
}) {
  const { timeZone } = useUser();
  const catalog = useCatalog();
  const [tags, setTags] = useState({ subjectId: block?.subjectId ?? catalog[0]?.id ?? "", topicId: block?.topicId ?? null });
  const [start, setStart] = useState(() => toLocalInput(block?.startsAt ?? defaultStart ?? new Date(Math.ceil(Date.now() / 3600_000) * 3600_000), timeZone));
  const [duration, setDuration] = useState(String(block?.durationMinutes ?? 60));
  const [notes, setNotes] = useState(block?.notes ?? "");
  const [repeat, setRepeat] = useState("1");
  const [scope, setScope] = useState<"one" | "following">("one");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const startsAt = fromLocalInput(start, timeZone);
    if (!startsAt) return setErrors({ startsAt: "Enter a start time" });
    setSaving(true);
    setErrors({});
    try {
      const body = { ...tags, startsAt: startsAt.toISOString(), durationMinutes: Number(duration), notes: notes.trim() || null };
      if (block) await api(`/api/blocks/${block.id}`, { method: "PATCH", body: { ...body, scope } });
      else await api("/api/blocks", { body: { ...body, ...(Number(repeat) > 1 ? { repeatWeeks: Number(repeat) } : {}) } });
      toast.success(block ? "Block updated" : "Study block added");
      onOpenChange(false);
      onSaved();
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
            <DialogTitle>{block ? "Edit study block" : "New study block"}</DialogTitle>
            <DialogDescription>Time in {timeZone}.</DialogDescription>
          </DialogHeader>
          <SubjectTopicPicker idPrefix="block" subjectId={tags.subjectId} topicId={tags.topicId} onChange={setTags} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="block-start">Start</Label>
              <Input id="block-start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} required />
              {errors.startsAt && <p className="text-sm text-destructive">{errors.startsAt}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="block-duration">Duration (minutes)</Label>
              <Input id="block-duration" inputMode="numeric" value={duration} onChange={(e) => setDuration(e.target.value)} />
              {errors.durationMinutes && <p className="text-sm text-destructive">{errors.durationMinutes}</p>}
            </div>
          </div>
          {!block && (
            <div className="space-y-1.5">
              <Label htmlFor="block-repeat">Repeat weekly for</Label>
              <div className="flex items-center gap-2 text-sm">
                <Input id="block-repeat" inputMode="numeric" value={repeat} onChange={(e) => setRepeat(e.target.value)} className="w-20" />
                weeks (1 = no repeat)
              </div>
            </div>
          )}
          {block?.seriesId && (
            <fieldset className="grid gap-1 text-sm">
              <legend className="mb-1 font-[550]">Weekly series</legend>
              <label className="flex items-center gap-2">
                <input type="radio" checked={scope === "one"} onChange={() => setScope("one")} /> Only this block
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" checked={scope === "following"} onChange={() => setScope("following")} /> This and later blocks
              </label>
            </fieldset>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="block-notes">Notes</Label>
            <Textarea id="block-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. P1 June 2023, questions 1–10" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !tags.subjectId}>
              {block ? "Save" : "Add block"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
