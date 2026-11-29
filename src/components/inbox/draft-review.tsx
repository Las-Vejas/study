"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangleIcon, CheckIcon } from "lucide-react";
import { toast } from "sonner";
import { useCatalog } from "@/components/catalog-context";
import { TopicCombobox } from "@/components/topic-combobox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/client-api";
import { MISTAKE_LABELS, MISTAKE_TYPES, type MistakeTypeValue } from "@/lib/constants";
import { scoreTone } from "@/lib/format";
import { QuizMarkdown } from "@/components/quiz/quiz-markdown";

export interface DraftItem {
  id: string;
  questionNumber: string;
  subjectId: string;
  topicId: string | null;
  suggestedTopic: string | null;
  marks: number;
  score: number;
  commandWord: string | null;
  mistakeType: MistakeTypeValue;
  feedback: string;
  fullMarkAnswer: string | null;
  confidence: number;
  usedMarkScheme: boolean;
  fileId: string | null;
  page: number | null;
  include: boolean;
  questionLogId: string | null;
}

export interface Draft {
  id: string;
  status: "PENDING_REVIEW" | "ACCEPTED" | "REJECTED";
  summary: string | null;
  items: DraftItem[];
  totals: { score: number; marks: number };
  task: { testId: string | null };
}

/** Claude's marks: correct anything, untick what to skip, then accept to save them as question logs. */
export function DraftReview({ draft }: { draft: Draft }) {
  const router = useRouter();
  const catalog = useCatalog();
  const [items, setItems] = useState(draft.items);
  const [createTopics, setCreateTopics] = useState(true);
  const [busy, setBusy] = useState(false);
  const pending = draft.status === "PENDING_REVIEW";
  const included = items.filter((i) => i.include);
  const total = { score: included.reduce((a, i) => a + i.score, 0), marks: included.reduce((a, i) => a + i.marks, 0) };
  const noScheme = items.some((i) => !i.usedMarkScheme);

  async function patch(item: DraftItem, change: Partial<DraftItem>) {
    const next = { ...item, ...change };
    if (next.score > next.marks) return toast.error("Score cannot be higher than marks");
    setItems((list) => list.map((i) => (i.id === item.id ? next : i)));
    try {
      await api(`/api/drafts/items/${item.id}`, { method: "PATCH", body: change });
    } catch (err) {
      setItems((list) => list.map((i) => (i.id === item.id ? item : i)));
      toast.error(err instanceof Error ? err.message : "Could not save");
    }
  }

  async function decide(action: "accept" | "reject" | "retry") {
    setBusy(true);
    try {
      if (action === "accept") {
        const r = await api<{ accepted: number; testId: string | null }>(`/api/drafts/${draft.id}/accept`, { body: { createSuggestedTopics: createTopics } });
        toast.success(`Saved ${r.accepted} question${r.accepted === 1 ? "" : "s"} to your log`);
        router.push(r.testId ? `/tests/${r.testId}` : "/questions");
      } else {
        await api(`/api/drafts/${draft.id}/reject`, { body: { retry: action === "retry" } });
        toast.success(action === "retry" ? "Sent back to Claude" : "Draft rejected");
      }
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Claude&apos;s marks: {total.score}/{total.marks}
        </CardTitle>
        <CardDescription>
          {pending ? "Check each question. Nothing is saved to your log until you accept." : draft.status === "ACCEPTED" ? "Accepted and saved to your question log." : "Rejected."}
          {draft.summary && <span className="mt-1 block whitespace-pre-wrap text-foreground">{draft.summary}</span>}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {noScheme && (
          <p className="flex items-start gap-2 rounded-xl bg-[color-mix(in_srgb,var(--warning)_18%,var(--card))] p-3 text-sm text-foreground">
            <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
            Some questions were marked without a mark scheme, so those marks are Claude&apos;s estimate.
          </p>
        )}
        <ul className="grid gap-3">
          {items.map((item) => {
            const subject = catalog.find((s) => s.id === item.subjectId);
            return (
              <li key={item.id} className="rounded-xl bg-muted p-4" data-testid="draft-item">
                <div className="flex flex-wrap items-center gap-2">
                  {pending && <Checkbox aria-label={`Include question ${item.questionNumber}`} checked={item.include} onCheckedChange={(c) => patch(item, { include: c === true })} />}
                  <span className="font-medium">Q{item.questionNumber}</span>
                  <span className={`font-semibold tabular-nums ${scoreTone((item.score / item.marks) * 100)}`}>
                    {item.score}/{item.marks}
                  </span>
                  {item.commandWord && <Badge variant="outline">{item.commandWord}</Badge>}
                  <Badge variant={item.usedMarkScheme ? "secondary" : "outline"}>{item.usedMarkScheme ? "Mark scheme used" : "No mark scheme"}</Badge>
                  <Badge variant="outline">{Math.round(item.confidence * 100)}% sure</Badge>
                  {item.fileId && (
                    <Link className="ml-auto text-xs text-muted-foreground underline" href={`/files/${item.fileId}`}>
                      Page {item.page ?? 1}
                    </Link>
                  )}
                </div>
                {pending ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                    <div className="min-w-0">
                      <TopicCombobox
                        topics={subject?.topics ?? []}
                        value={item.topicId ?? ""}
                        onChange={(t) => patch(item, { topicId: t })}
                        placeholder={item.suggestedTopic ? `New topic: ${item.suggestedTopic}` : "Choose a topic"}
                        invalid={!item.topicId && !item.suggestedTopic}
                      />
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Input aria-label="Score" className="w-16" inputMode="numeric" defaultValue={item.score} onBlur={(e) => Number(e.target.value) !== item.score && patch(item, { score: Number(e.target.value) })} />/
                      <Input aria-label="Marks" className="w-16" inputMode="numeric" defaultValue={item.marks} onBlur={(e) => Number(e.target.value) !== item.marks && patch(item, { marks: Number(e.target.value) })} />
                    </div>
                    <Select value={item.mistakeType} onValueChange={(v) => patch(item, { mistakeType: v as MistakeTypeValue })}>
                      <SelectTrigger className="w-44" aria-label="Mistake type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {MISTAKE_TYPES.map((m) => (
                          <SelectItem key={m} value={m}>
                            {MISTAKE_LABELS[m]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  item.questionLogId && <p className="mt-1 text-xs text-muted-foreground">Saved to your question log.</p>
                )}
                <QuizMarkdown className="mt-3 text-sm">{item.feedback}</QuizMarkdown>
                {item.fullMarkAnswer && (
                  <div className="mt-2 text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">For full marks</p>
                    <QuizMarkdown>{item.fullMarkAnswer}</QuizMarkdown>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {pending && (
          <div className="grid gap-3 pt-4">
            {items.some((i) => !i.topicId && i.suggestedTopic) && (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={createTopics} onCheckedChange={(c) => setCreateTopics(c === true)} />
                Create Claude&apos;s suggested topics for questions without a topic
              </label>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => decide("accept")} disabled={busy || included.length === 0}>
                <CheckIcon /> Accept {included.length} question{included.length === 1 ? "" : "s"}
              </Button>
              <Button variant="outline" onClick={() => decide("retry")} disabled={busy}>
                Ask Claude to redo it
              </Button>
              <Button variant="ghost" className="text-destructive" onClick={() => decide("reject")} disabled={busy}>
                Reject
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
