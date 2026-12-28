"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCatalog } from "@/components/catalog-context";
import { UploadButton } from "@/components/files/upload-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useOnline } from "@/components/offline-banner";
import { api, ClientApiError } from "@/lib/client-api";
import { FILE_ROLE_LABELS } from "@/lib/schemas/files";
import { cn } from "@/lib/utils";

type Kind = "MARK_ANSWER" | "MARK_TEST" | "EXTRACT_QUESTIONS";
interface FileOption {
  id: string;
  name: string;
  role: keyof typeof FILE_ROLE_LABELS;
  pages: number | null;
}

const KINDS: { kind: Kind; title: string; description: string }[] = [
  { kind: "MARK_ANSWER", title: "Mark my answer", description: "A question and your answer. Add the mark scheme if you have it." },
  { kind: "MARK_TEST", title: "Mark a whole test", description: "Several pages: Claude splits them into questions and marks each one." },
  { kind: "EXTRACT_QUESTIONS", title: "Extract questions", description: "Turn a past paper into quiz questions in your bank." },
];

const NONE = "__none__";

export function NewTaskForm({ files: initialFiles, tests, defaults }: { files: FileOption[]; tests: { id: string; title: string; subjectId: string }[]; defaults: { testId?: string; fileId?: string; kind?: Kind } }) {
  const router = useRouter();
  const catalog = useCatalog();
  const online = useOnline();
  const [files, setFiles] = useState(initialFiles);
  const [kind, setKind] = useState<Kind>(defaults.kind ?? (defaults.testId ? "MARK_TEST" : "MARK_ANSWER"));
  const [selected, setSelected] = useState<Set<string>>(() => new Set(defaults.fileId ? [defaults.fileId] : []));
  const [scheme, setScheme] = useState<Set<string>>(new Set());
  const [schemeText, setSchemeText] = useState("");
  const [testId, setTestId] = useState(defaults.testId ?? "");
  const test = tests.find((t) => t.id === testId);
  const [subjectId, setSubjectId] = useState(test?.subjectId ?? catalog[0]?.id ?? "");
  const [instructions, setInstructions] = useState("");
  const [busy, setBusy] = useState(false);

  const toggle = (set: Set<string>, id: string, on: boolean) => {
    const n = new Set(set);
    if (on) n.add(id);
    else n.delete(id);
    return n;
  };

  async function submit() {
    setBusy(true);
    try {
      const task = await api<{ id: string }>("/api/tasks", {
        body: {
          kind,
          fileIds: [...selected],
          markSchemeFileIds: [...scheme].filter((id) => !selected.has(id)),
          markSchemeText: schemeText.trim() || null,
          subjectId: subjectId || undefined,
          testId: testId || null,
          instructions: instructions.trim() || null,
        },
      });
      router.push(`/inbox/${task.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ClientApiError && err.fields ? Object.values(err.fields)[0] : err instanceof Error ? err.message : "Could not create the task");
    } finally {
      setBusy(false);
    }
  }

  const addUploaded = (role: "MY_ANSWER" | "MARK_SCHEME" | "QUESTION_PAPER") => (up: { id: string; name: string; pages: number | null }[]) => {
    setFiles((f) => [...up.map((u) => ({ ...u, role })), ...f]);
    if (role === "MARK_SCHEME") setScheme((s) => new Set([...s, ...up.map((u) => u.id)]));
    else setSelected((s) => new Set([...s, ...up.map((u) => u.id)]));
  };

  return (
    <div className="grid max-w-[820px] gap-10">
      {!online && <p className="text-sm text-warning">The Claude inbox needs a connection.</p>}
      <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="What should Claude do?">
        {KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            role="radio"
            aria-checked={kind === k.kind}
            onClick={() => setKind(k.kind)}
            className={cn("flex flex-col rounded-xl bg-muted p-4 text-left transition-[background-color,transform] duration-150 hover:bg-secondary active:scale-[0.99]", kind === k.kind && "bg-[color-mix(in_oklab,var(--primary)_22%,var(--field-sheet))] hover:bg-[color-mix(in_oklab,var(--primary)_22%,var(--field-sheet))]")}
          >
            <p className="font-[550]">{k.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{k.description}</p>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{kind === "EXTRACT_QUESTIONS" ? "The past paper" : "Your work"}</CardTitle>
          <CardDescription>Upload photos or PDFs, or pick files you uploaded before.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div>
            <UploadButton
              label={kind === "EXTRACT_QUESTIONS" ? "Upload the paper" : "Upload answers"}
              defaultRole={kind === "EXTRACT_QUESTIONS" ? "QUESTION_PAPER" : "MY_ANSWER"}
              testId={testId || null}
              variant="outline"
              onUploaded={addUploaded(kind === "EXTRACT_QUESTIONS" ? "QUESTION_PAPER" : "MY_ANSWER")}
            />
          </div>
          <FilePicker files={files} selected={selected} onToggle={(id, on) => setSelected((s) => toggle(s, id, on))} />
        </CardContent>
      </Card>

      {kind !== "EXTRACT_QUESTIONS" && (
        <Card>
          <CardHeader>
            <CardTitle>Mark scheme (optional)</CardTitle>
            <CardDescription>Without one, Claude marks from its own knowledge and says so; it never invents a mark scheme.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <div>
              <UploadButton label="Upload mark scheme" defaultRole="MARK_SCHEME" testId={testId || null} variant="outline" onUploaded={addUploaded("MARK_SCHEME")} />
            </div>
            <FilePicker files={files.filter((f) => f.role === "MARK_SCHEME")} selected={scheme} onToggle={(id, on) => setScheme((s) => toggle(s, id, on))} />
            <Label htmlFor="task-scheme">Or type it</Label>
            <Textarea id="task-scheme" rows={3} value={schemeText} onChange={(e) => setSchemeText(e.target.value)} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="task-test">Test (optional)</Label>
            <Select
              value={testId || NONE}
              onValueChange={(v) => {
                const id = v === NONE ? "" : v;
                setTestId(id);
                const t = tests.find((x) => x.id === id);
                if (t) setSubjectId(t.subjectId);
              }}
            >
              <SelectTrigger id="task-test" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>No test</SelectItem>
                {tests.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="task-subject">Subject</Label>
            <Select value={subjectId} onValueChange={setSubjectId} disabled={!!testId}>
              <SelectTrigger id="task-subject" className="w-full">
                <SelectValue placeholder="Choose" />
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
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="task-instructions">Notes for Claude</Label>
            <Textarea id="task-instructions" rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g. Questions 3 and 4 only; June 2023 Paper 2" />
          </div>
        </CardContent>
      </Card>

      <div>
        <Button size="lg" onClick={submit} disabled={busy || !online || selected.size === 0}>
          Send to Claude inbox
        </Button>
      </div>
    </div>
  );
}

function FilePicker({ files, selected, onToggle }: { files: FileOption[]; selected: Set<string>; onToggle: (id: string, on: boolean) => void }) {
  if (files.length === 0) return null;
  return (
    <ul className="rows max-h-64 overflow-y-auto">
      {files.map((f) => (
        <li key={f.id}>
          <label className="flex min-h-11 items-center gap-3 py-2">
            <Checkbox checked={selected.has(f.id)} onCheckedChange={(c) => onToggle(f.id, c === true)} />
            <span className="min-w-0 flex-1 truncate">{f.name}</span>
            <span className="text-xs text-muted-foreground">
              {FILE_ROLE_LABELS[f.role]}
              {f.pages ? `, ${f.pages} page${f.pages === 1 ? "" : "s"}` : ""}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
