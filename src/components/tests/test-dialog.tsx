"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useCatalog } from "@/components/catalog-context";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useUser } from "@/components/user-context";
import type { TestItem } from "@/lib/calendar-ui";
import { api, ClientApiError } from "@/lib/client-api";
import { fromLocalInput, toLocalInput } from "@/lib/datetime-input";
import { TEST_KIND_LABELS, TEST_KINDS, type TestKindValue } from "@/lib/grades";

/** Create or edit a test's details (the result is entered on the test page). */
export function TestDialog({
  open,
  onOpenChange,
  test,
  defaultStart,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  test?: TestItem | null;
  defaultStart?: string;
  onSaved: (id: string) => void;
}) {
  const { timeZone } = useUser();
  const catalog = useCatalog();
  const [subjectId, setSubjectId] = useState(test?.subjectId ?? catalog[0]?.id ?? "");
  const [title, setTitle] = useState(test?.title ?? "");
  const [kind, setKind] = useState<TestKindValue>(test?.kind ?? "SCHOOL_TEST");
  const [start, setStart] = useState(() => toLocalInput(test?.startsAt ?? defaultStart ?? new Date(Date.now() + 7 * 86400_000), timeZone));
  const [duration, setDuration] = useState(test?.durationMinutes ? String(test.durationMinutes) : "");
  const [location, setLocation] = useState(test?.location ?? "");
  const [maxMarks, setMaxMarks] = useState(test?.maxMarks ? String(test.maxMarks) : "");
  const [notes, setNotes] = useState(test?.notes ?? "");
  const [paperIds, setPaperIds] = useState<string[]>(test?.papers.map((p) => p.id) ?? []);
  const [topicIds, setTopicIds] = useState<string[]>(test?.topics.map((t) => t.id) ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const subject = catalog.find((s) => s.id === subjectId);

  const toggle = (list: string[], id: string, on: boolean) => (on ? [...list, id] : list.filter((x) => x !== id));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const startsAt = fromLocalInput(start, timeZone);
    if (!startsAt) return setErrors({ startsAt: "Enter a date and time" });
    setSaving(true);
    setErrors({});
    try {
      const body = {
        subjectId,
        title: title.trim(),
        kind,
        startsAt: startsAt.toISOString(),
        durationMinutes: duration ? Number(duration) : null,
        location: location.trim() || null,
        maxMarks: maxMarks ? Number(maxMarks) : null,
        notes: notes.trim() || null,
        paperIds,
        topicIds,
      };
      const saved = test
        ? await api<{ id: string }>(`/api/tests/${test.id}`, { method: "PATCH", body })
        : await api<{ id: string }>("/api/tests", { body });
      toast.success(test ? "Test updated" : "Test added");
      onOpenChange(false);
      onSaved(saved.id);
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) setErrors(err.fields);
      else toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <form onSubmit={save} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{test ? "Edit test" : "New test"}</DialogTitle>
            <DialogDescription>Add the result later from the test page.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="test-subject">Subject</Label>
              <Select
                value={subjectId}
                onValueChange={(v) => {
                  setSubjectId(v);
                  setPaperIds([]);
                  setTopicIds([]);
                }}
              >
                <SelectTrigger id="test-subject" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {catalog.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="test-kind">Kind</Label>
              <Select value={kind} onValueChange={(v) => setKind(v as TestKindValue)}>
                <SelectTrigger id="test-kind" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEST_KINDS.map((k) => (
                    <SelectItem key={k} value={k}>
                      {TEST_KIND_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="test-title">Title</Label>
            <Input id="test-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Physics mock, Paper 2" required />
            {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
          </div>
          <div className="grid gap-3 sm:grid-cols-[1.6fr_1fr_1fr]">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="test-start">Date and time</Label>
              <Input id="test-start" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} required />
              {errors.startsAt && <p className="text-sm text-destructive">{errors.startsAt}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="test-duration">Minutes</Label>
              <Input id="test-duration" inputMode="numeric" value={duration} onChange={(e) => setDuration(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="test-location">Location</Label>
              <Input id="test-location" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="test-max">Maximum marks</Label>
              <Input id="test-max" inputMode="numeric" value={maxMarks} onChange={(e) => setMaxMarks(e.target.value)} />
              {errors.maxMarks && <p className="text-sm text-destructive">{errors.maxMarks}</p>}
            </div>
          </div>
          {subject && subject.papers.length > 0 && (
            <fieldset>
              <legend className="mb-1.5 text-sm font-[550]">Papers</legend>
              <div className="flex flex-wrap gap-3">
                {subject.papers.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={paperIds.includes(p.id)} onCheckedChange={(c) => setPaperIds((l) => toggle(l, p.id, c === true))} />
                    {p.code}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {subject && subject.topics.length > 0 && (
            <fieldset>
              <legend className="mb-1.5 text-sm font-[550]">Topics covered</legend>
              <div className="grid max-h-40 gap-1.5 overflow-y-auto rounded-xl border border-field-line p-3 sm:grid-cols-2">
                {subject.topics.map((t) => (
                  <label key={t.id} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={topicIds.includes(t.id)} onCheckedChange={(c) => setTopicIds((l) => toggle(l, t.id, c === true))} />
                    <span className="truncate">
                      {t.number}. {t.name}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="test-notes">Notes</Label>
            <Textarea id="test-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !subjectId}>
              {test ? "Save" : "Add test"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
