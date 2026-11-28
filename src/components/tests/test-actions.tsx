"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import type { TestItem } from "@/lib/calendar-ui";
import { api } from "@/lib/client-api";
import { TestDialog } from "./test-dialog";

export function NewTestButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusIcon /> New test
      </Button>
      {open && <TestDialog open onOpenChange={setOpen} onSaved={(id) => router.push(`/tests/${id}`)} />}
    </>
  );
}

export function TestHeaderActions({ test }: { test: TestItem }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setEditing(true)}>
        Edit
      </Button>
      <Button variant="ghost" className="text-destructive" onClick={() => setDeleting(true)}>
        Delete
      </Button>
      {editing && <TestDialog open test={test} onOpenChange={setEditing} onSaved={() => router.refresh()} />}
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title="Delete this test?"
        description="Its question logs stay in your question log, unlinked from the test."
        onConfirm={async () => {
          await api(`/api/tests/${test.id}`, { method: "DELETE" });
          toast.success("Test deleted");
          router.push("/tests");
          router.refresh();
        }}
      />
    </>
  );
}

/** Enter the result directly or add it up from the linked questions; optional grade override. */
export function TestResultForm({ test, questionCount }: { test: TestItem & { scoreFromQuestions: boolean; score: number | null; grade: string | null }; questionCount: number }) {
  const router = useRouter();
  const [mode, setMode] = useState<"direct" | "questions">(test.scoreFromQuestions ? "questions" : "direct");
  const [score, setScore] = useState(test.score !== null ? String(test.score) : "");
  const [max, setMax] = useState(test.maxMarks ? String(test.maxMarks) : "");
  const [grade, setGrade] = useState(test.grade ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await api(`/api/tests/${test.id}/result`, {
        body:
          mode === "questions"
            ? { fromQuestions: true, grade: grade.trim() || null }
            : { score: score === "" ? null : Number(score), maxMarks: max === "" ? null : Number(max), grade: grade.trim() || null },
      });
      toast.success("Result saved");
      router.refresh();
    } catch (err) {
      const fields = (err as { fields?: Record<string, string> }).fields;
      if (fields) setErrors(fields);
      toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-4 text-sm">
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2">
          <input type="radio" checked={mode === "direct"} onChange={() => setMode("direct")} /> Enter the total
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" checked={mode === "questions"} onChange={() => setMode("questions")} /> Add up the {questionCount} linked question{questionCount === 1 ? "" : "s"}
        </label>
      </div>
      {mode === "direct" && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1.5">
            <span className="font-medium">Score</span>
            <input className="h-9 w-24 rounded-md border bg-transparent px-3" inputMode="numeric" value={score} onChange={(e) => setScore(e.target.value)} aria-invalid={!!errors.score} />
          </label>
          <span className="pb-2">out of</span>
          <label className="grid gap-1.5">
            <span className="font-medium">Max marks</span>
            <input className="h-9 w-24 rounded-md border bg-transparent px-3" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} />
          </label>
        </div>
      )}
      {(errors.score || errors.maxMarks) && <p className="text-destructive">{errors.score ?? errors.maxMarks}</p>}
      <label className="grid w-fit gap-1.5">
        <span className="font-medium">Grade (optional, overrides the boundaries)</span>
        <input className="h-9 w-24 rounded-md border bg-transparent px-3" value={grade} onChange={(e) => setGrade(e.target.value)} />
      </label>
      <div>
        <Button type="submit" disabled={busy}>
          Save result
        </Button>
      </div>
    </form>
  );
}

export function BoundariesEditor({ testId, initial }: { testId: string; initial: { grade: string; minMarks: number }[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial.map((b) => ({ grade: b.grade, min: String(b.minMarks) })));
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try {
      const gradeBoundaries = rows.filter((r) => r.grade.trim() && r.min !== "").map((r) => ({ grade: r.grade.trim(), minMarks: Number(r.min) }));
      await api(`/api/tests/${testId}`, { method: "PATCH", body: { gradeBoundaries } });
      toast.success("Grade boundaries saved");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid gap-3 text-sm">
      {rows.length === 0 && <p className="text-muted-foreground">No boundaries. Add them to get a grade from the score.</p>}
      {rows.map((r, i) => (
        <div key={i} className="flex items-center gap-2">
          <input aria-label="Grade" className="h-9 w-20 rounded-md border bg-transparent px-3" value={r.grade} placeholder="A" onChange={(e) => setRows((x) => x.map((y, j) => (j === i ? { ...y, grade: e.target.value } : y)))} />
          <span className="text-muted-foreground">≥</span>
          <input aria-label="Minimum marks" className="h-9 w-20 rounded-md border bg-transparent px-3" inputMode="numeric" value={r.min} onChange={(e) => setRows((x) => x.map((y, j) => (j === i ? { ...y, min: e.target.value } : y)))} />
                    <Button type="button" size="icon" variant="ghost" aria-label="Remove boundary" onClick={() => setRows((x) => x.filter((_, j) => j !== i))}>
            ×
          </Button>
        </div>
      ))}
      <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => setRows((x) => [...x, { grade: "", min: "" }])}>
          Add boundary
        </Button>
        <Button type="button" size="sm" disabled={busy} onClick={save}>
          Save boundaries
        </Button>
      </div>
    </div>
  );
}
