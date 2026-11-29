"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/client-api";
import { CUSTOM_SUBJECT_COLOURS } from "@/lib/subject-presets";

export interface PresetOption {
  key: string;
  name: string;
  code: string;
  level: string;
  colour: string;
  topics: number;
  papers: number;
}

interface CustomSubject {
  name: string;
  level: string;
  code: string;
  colour: string;
}

export function SubjectPicker({ firstName, presets }: { firstName: string; presets: PresetOption[] }) {
  const router = useRouter();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [custom, setCustom] = useState<CustomSubject[]>([]);
  const [draft, setDraft] = useState({ name: "", level: "", code: "" });
  const [draftError, setDraftError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const total = picked.size + custom.length;
  const taken = new Set([
    ...presets.filter((p) => picked.has(p.key)).map((p) => p.name.toLowerCase()),
    ...custom.map((c) => c.name.toLowerCase()),
  ]);

  function toggle(key: string, on: boolean) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  }

  function addCustom() {
    const name = draft.name.trim();
    if (!name) return setDraftError("Type the subject's name");
    if (taken.has(name.toLowerCase())) return setDraftError(`${name} is already in your list`);
    const preset = presets.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (preset && !draft.level.trim() && !draft.code.trim()) {
      // Typing a preset's name ticks the preset, which brings its topics along.
      toggle(preset.key, true);
    } else {
      setCustom((c) => [
        ...c,
        { name, level: draft.level.trim(), code: draft.code.trim(), colour: CUSTOM_SUBJECT_COLOURS[c.length % CUSTOM_SUBJECT_COLOURS.length] },
      ]);
    }
    setDraft({ name: "", level: "", code: "" });
    setDraftError(null);
  }

  async function finish(skip: boolean) {
    setBusy(true);
    try {
      await api("/api/subjects/setup", {
        body: skip ? {} : { presets: [...picked], subjects: custom },
      });
      if (!skip) toast.success(`Added ${total} subject${total === 1 ? "" : "s"}`);
      router.replace("/");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save your subjects");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <div className="space-y-2 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" className="mx-auto size-10" />
        <h1 className="text-2xl font-semibold tracking-tight">Welcome, {firstName}. What are you studying?</h1>
        <p className="text-muted-foreground">
          Pick your subjects to get started. You can add, rename or remove them later on Subjects &amp; topics.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cambridge A Level</CardTitle>
          <CardDescription>Tick the ones you take. Physics comes with its syllabus topics and papers.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-2 gap-2 lg:grid-cols-3" aria-label="Preset subjects">
            {presets.map((p) => {
              const on = picked.has(p.key);
              return (
                <li key={p.key}>
                  <Label
                    className={`flex h-full cursor-pointer items-start gap-3 border p-3 font-normal transition-colors hover:bg-muted/60 ${on ? "border-primary bg-primary/5" : ""}`}
                  >
                    <Checkbox checked={on} onCheckedChange={(v) => toggle(p.key, v === true)} aria-label={p.name} className="mt-0.5" />
                    <span className="min-w-0 space-y-0.5">
                      <span className="flex items-center gap-2 font-medium">
                        <span className="size-2.5 shrink-0 rounded-full" style={{ background: p.colour }} />
                        <span className="truncate">{p.name}</span>
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {p.code}
                        {p.topics > 0 && ` · ${p.topics} topics · ${p.papers} papers`}
                      </span>
                    </span>
                  </Label>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add your own</CardTitle>
          <CardDescription>For anything not listed: another board, IB, GCSE, a uni module…</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <form
            className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              addCustom();
            }}
            noValidate
          >
            <div className="grid gap-1.5">
              <Label htmlFor="custom-name">Subject</Label>
              <Input
                id="custom-name"
                placeholder="Art and Design"
                value={draft.name}
                maxLength={100}
                aria-invalid={!!draftError}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="custom-level">Level</Label>
              <Input id="custom-level" placeholder="GCSE" value={draft.level} maxLength={50} onChange={(e) => setDraft({ ...draft, level: e.target.value })} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="custom-code">Code</Label>
              <Input id="custom-code" placeholder="8202" value={draft.code} maxLength={50} onChange={(e) => setDraft({ ...draft, code: e.target.value })} />
            </div>
            <Button type="submit" variant="outline">
              <PlusIcon /> Add
            </Button>
          </form>
          {draftError && <p className="-mt-2 text-sm text-destructive">{draftError}</p>}
          {custom.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Your own subjects">
              {custom.map((c) => (
                <li key={c.name} className="flex items-center gap-2 border py-1 pr-1 pl-3 text-sm">
                  <span className="size-2.5 rounded-full" style={{ background: c.colour }} />
                  {c.name}
                  {(c.level || c.code) && <span className="text-muted-foreground">{[c.level, c.code].filter(Boolean).join(" · ")}</span>}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${c.name}`}
                    onClick={() => setCustom((list) => list.filter((x) => x !== c))}
                  >
                    <XIcon />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <Button variant="ghost" disabled={busy} onClick={() => finish(true)}>
          Skip for now
        </Button>
        <Button disabled={busy || total === 0} onClick={() => finish(false)}>
          {total === 0 ? "Pick at least one subject" : `Continue with ${total} subject${total === 1 ? "" : "s"}`}
        </Button>
      </div>
    </div>
  );
}
