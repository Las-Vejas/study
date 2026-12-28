"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlayIcon, RotateCcwIcon, SparklesIcon, ZapIcon } from "lucide-react";
import { toast } from "sonner";
import { useCatalog } from "@/components/catalog-context";
import { useClaudeConnected } from "@/components/claude/claude-status";
import { CopyPrompt } from "@/components/claude/copy-prompt";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/client-api";
import { newClientId } from "@/lib/offline-client";

const ALL = "__all__";

/** Builds the request for Claude from the user's choices; Claude reads stats and saves the quiz over MCP. */
export function AskClaudeForQuiz() {
  const catalog = useCatalog();
  const connected = useClaudeConnected();
  const [open, setOpen] = useState(false);
  const [subjectId, setSubjectId] = useState(ALL);
  const [topics, setTopics] = useState("my 3 weakest topics");
  const [count, setCount] = useState("10");
  const [mix, setMix] = useState("mostly multiple choice with a couple of long-answer questions");
  const [difficulty, setDifficulty] = useState("mixed difficulty");
  const subject = catalog.find((s) => s.id === subjectId);
  const prompt = `Use Study Tracker to make me a quiz${subject ? ` in ${subject.name}` : ""} on ${topics}: ${count} questions, ${mix}, ${difficulty}. Read quiz_generation_context first, then save it with quiz_create.`;
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <SparklesIcon /> Ask Claude for a quiz
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Ask Claude for a quiz</DialogTitle>
            <DialogDescription>Claude reads your stats and syllabus topics and saves the quiz here.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="q-subject">Subject</Label>
              <Select value={subjectId} onValueChange={setSubjectId}>
                <SelectTrigger id="q-subject" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Any subject</SelectItem>
                  {catalog.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="q-count">Questions</Label>
              <Input id="q-count" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="q-topics">Topics</Label>
              <Input id="q-topics" value={topics} onChange={(e) => setTopics(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="q-mix">Question types</Label>
              <Select value={mix} onValueChange={setMix}>
                <SelectTrigger id="q-mix" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mostly multiple choice with a couple of long-answer questions">Mixed</SelectItem>
                  <SelectItem value="multiple choice only">Multiple choice only</SelectItem>
                  <SelectItem value="long-answer questions only, with mark schemes">Long answers only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="q-diff">Difficulty</Label>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger id="q-diff" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mixed difficulty">Mixed</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium difficulty">Medium</SelectItem>
                  <SelectItem value="hard, exam-level">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <CopyPrompt prompt={prompt} connected={connected} />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function PracticeButtons() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function make(path: "weakest" | "retry-wrong") {
    setBusy(true);
    try {
      const quiz = await api<{ id: string }>(`/api/quizzes/${path}`, { body: { count: 10 } });
      const attempt = await api<{ id: string }>(`/api/quizzes/${quiz.id}/attempts`, { body: { clientId: newClientId() } });
      router.push(`/quiz/attempt/${attempt.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not make the quiz");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Button variant="outline" disabled={busy} onClick={() => make("weakest")}>
        <ZapIcon /> Quick quiz on weakest topics
      </Button>
      <Button variant="outline" disabled={busy} onClick={() => make("retry-wrong")}>
        <RotateCcwIcon /> Retry questions I got wrong
      </Button>
    </>
  );
}

export function StartQuizButton({ quizId, label = "Start", variant, size }: { quizId: string; label?: string } & Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      size={size}
      variant={variant}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const a = await api<{ id: string }>(`/api/quizzes/${quizId}/attempts`, { body: { clientId: newClientId() } });
          router.push(`/quiz/attempt/${a.id}`);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Could not start");
          setBusy(false);
        }
      }}
    >
      <PlayIcon /> {label}
    </Button>
  );
}
