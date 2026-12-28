"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { SubjectTopicPicker } from "@/components/subject-topic-picker";
import { useCatalog } from "@/components/catalog-context";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, ClientApiError } from "@/lib/client-api";
import { DIFFICULTIES, DIFFICULTY_LABELS } from "@/lib/schemas/quiz";
import Link from "next/link";
import { QuizMarkdown } from "./quiz-markdown";

export interface BankQuestion {
  id: string;
  subjectId: string;
  topicId: string;
  type: "MCQ" | "LONG";
  difficulty: (typeof DIFFICULTIES)[number];
  prompt: string;
  options: string[];
  correctIndex: number | null;
  explanation: string | null;
  marks: number;
  markScheme: string | null;
  modelAnswer: string | null;
}

/** Write a bank question, or edit any question (including Claude's). */
export function QuestionEditor({ question, trigger }: { question?: BankQuestion; trigger?: React.ReactElement }) {
  const router = useRouter();
  const catalog = useCatalog();
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<{ subjectId: string; topicId: string | null }>({ subjectId: question?.subjectId ?? catalog[0]?.id ?? "", topicId: question?.topicId ?? null });
  const [type, setType] = useState<"MCQ" | "LONG">(question?.type ?? "MCQ");
  const [difficulty, setDifficulty] = useState(question?.difficulty ?? "MEDIUM");
  const [prompt, setPrompt] = useState(question?.prompt ?? "");
  const [options, setOptions] = useState<string[]>(question?.options.length ? question.options : ["", "", "", ""]);
  const [correct, setCorrect] = useState<number>(question?.correctIndex ?? 0);
  const [explanation, setExplanation] = useState(question?.explanation ?? "");
  const [marks, setMarks] = useState(String(question?.marks ?? (type === "MCQ" ? 1 : 4)));
  const [markScheme, setMarkScheme] = useState(question?.markScheme ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const opts = options.map((o) => o.trim()).filter(Boolean);
    const body = {
      subjectId: tags.subjectId,
      topicId: tags.topicId,
      type,
      difficulty,
      prompt,
      options: type === "MCQ" ? opts : [],
      correctIndex: type === "MCQ" ? correct : null,
      explanation: explanation.trim() || null,
      marks: Number(marks) || 1,
      markScheme: markScheme.trim() || null,
    };
    try {
      if (question) await api(`/api/quiz-questions/${question.id}`, { method: "PATCH", body });
      else await api("/api/quiz-questions", { body });
      toast.success(question ? "Question updated" : "Question added to your bank");
      setOpen(false);
      router.refresh();
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) setErrors(err.fields);
      toast.error(err instanceof Error ? err.message : "Could not save");
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {trigger ?? (
            <Button variant="outline">
              <PlusIcon /> New question
            </Button>
          )}
        </DialogTrigger>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <form onSubmit={save} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>{question ? "Edit question" : "New question"}</DialogTitle>
              <DialogDescription>Questions live in your bank and can be reused in any quiz.</DialogDescription>
            </DialogHeader>
            <SubjectTopicPicker idPrefix="qq" subjectId={tags.subjectId} topicId={tags.topicId} onChange={setTags} topicOptional={false} />
            {errors.topicId && <p className="text-sm text-destructive">{errors.topicId}</p>}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="qq-type">Type</Label>
                <Select value={type} onValueChange={(v) => setType(v as "MCQ" | "LONG")}>
                  <SelectTrigger id="qq-type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MCQ">Multiple choice</SelectItem>
                    <SelectItem value="LONG">Long answer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="qq-diff">Difficulty</Label>
                <Select value={difficulty} onValueChange={(v) => setDifficulty(v as BankQuestion["difficulty"])}>
                  <SelectTrigger id="qq-diff" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DIFFICULTIES.map((d) => (
                      <SelectItem key={d} value={d}>
                        {DIFFICULTY_LABELS[d]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="qq-marks">Marks</Label>
                <Input id="qq-marks" inputMode="numeric" value={marks} onChange={(e) => setMarks(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qq-prompt">Question</Label>
              <Textarea id="qq-prompt" rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} required />
              <p className="text-xs text-muted-foreground">
                Markdown, maths in <code>$…$</code>, and <code>```graph</code> or <code>```svg</code> figures.{" "}
                <Link href="/docs/quiz" target="_blank" className="underline">
                  How to write them
                </Link>
              </p>
              {errors.prompt && <p className="text-sm text-destructive">{errors.prompt}</p>}
              {prompt.trim() && /[*_`$#|\[\]]|\n/.test(prompt) && (
                <div className="rounded-xl bg-muted p-3.5">
                  <p className="mb-2 text-xs font-[550] text-muted-foreground">Preview</p>
                  <QuizMarkdown>{prompt}</QuizMarkdown>
                </div>
              )}
            </div>
            {type === "MCQ" ? (
              <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm font-[550]">Options (tick the right one)</legend>
                {options.map((o, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input type="radio" className="size-[18px] flex-none accent-(--primary)" name="qq-correct" aria-label={`Option ${i + 1} is right`} checked={correct === i} onChange={() => setCorrect(i)} />
                    <Input aria-label={`Option ${i + 1}`} value={o} onChange={(e) => setOptions((x) => x.map((y, j) => (j === i ? e.target.value : y)))} />
                  </div>
                ))}
                {errors.options && <p className="text-sm text-destructive">{errors.options}</p>}
                {errors.correctIndex && <p className="text-sm text-destructive">{errors.correctIndex}</p>}
                <Label htmlFor="qq-expl">Explanation</Label>
                <Textarea id="qq-expl" rows={2} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
              </fieldset>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="qq-scheme">Mark scheme or model answer</Label>
                <Textarea id="qq-scheme" rows={4} value={markScheme} onChange={(e) => setMarkScheme(e.target.value)} />
                {errors.markScheme && <p className="text-sm text-destructive">{errors.markScheme}</p>}
              </div>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{question ? "Save" : "Add question"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
