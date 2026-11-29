"use client";

import { refreshIfOnline } from "@/lib/safe-refresh";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2Icon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, XCircleIcon } from "lucide-react";
import { toast } from "sonner";
import { UploadButton } from "@/components/files/upload-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/client-api";
import { newClientId, submitOrQueue } from "@/lib/offline-client";
import { formatClock } from "@/lib/timer";
import { cn } from "@/lib/utils";
import { QuizMarkdown } from "./quiz-markdown";

interface AttemptQuestion {
  position: number;
  id: string;
  type: "MCQ" | "LONG";
  prompt: string;
  marks: number;
  imageFileId: string | null;
  topic: { number: number; name: string };
  options: string[];
  answer: { choice: number | null; text: string | null; fileId: string | null; correct: boolean | null; score: number | null; feedback: string | null } | null;
  correctChoice: number | null;
  explanation: string | null;
  markScheme: string | null;
  modelAnswer: string | null;
}

export interface Attempt {
  id: string;
  status: "IN_PROGRESS" | "AWAITING_MARKING" | "MARKED";
  quiz: { id: string; title: string };
  deadlineAt: string | null;
  score: number | null;
  maxScore: number | null;
  taskId: string | null;
  questions: AttemptQuestion[];
}

function OptionList({ q, picked, onPick, locked }: { q: AttemptQuestion; picked: number | null; onPick: (i: number) => void; locked: boolean }) {
  return (
    <div className="grid gap-2" role="radiogroup" aria-label="Options">
      {q.options.map((opt, i) => {
        const isRight = locked && q.correctChoice === i;
        const isWrongPick = locked && picked === i && q.correctChoice !== i;
        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={picked === i}
            disabled={locked}
            onClick={() => onPick(i)}
            className={cn(
              "flex items-start gap-3 rounded-xl bg-muted p-3 text-left text-base transition-[background-color,color,transform] duration-150 active:scale-[0.99]",
              !locked && "hover:bg-secondary",
              picked === i && !locked && "bg-[color-mix(in_srgb,var(--primary)_18%,var(--card))] ring-2 ring-primary hover:bg-[color-mix(in_srgb,var(--primary)_18%,var(--card))]",
              isRight && "bg-[color-mix(in_srgb,var(--positive)_22%,var(--card))]",
              isWrongPick && "bg-[color-mix(in_srgb,var(--destructive)_22%,var(--card))]",
            )}
          >
            <span className="flex size-6 shrink-0 items-center justify-center text-base font-semibold leading-none">{String.fromCharCode(65 + i)}</span>
            <QuizMarkdown inline className="flex-1">{opt}</QuizMarkdown>
            {isRight && <CheckCircle2Icon className="size-5 text-positive" aria-label="Right answer" />}
            {isWrongPick && <XCircleIcon className="size-5 text-destructive" aria-label="Your answer" />}
          </button>
        );
      })}
    </div>
  );
}

export function QuizTaker({ initial }: { initial: Attempt }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState(initial);
  const [index, setIndex] = useState(() => Math.max(0, initial.questions.findIndex((q) => !q.answer)));
  const [picked, setPicked] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [fileId, setFileId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const finished = attempt.status !== "IN_PROGRESS";
  const q = attempt.questions[index];
  const answered = attempt.questions.filter((x) => x.answer).length;

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setPicked(q?.answer?.choice ?? null);
    setText(q?.answer?.text ?? "");
    setFileId(q?.answer?.fileId ?? null);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [q?.id, q?.answer]);

  const submit = useCallback(async () => {
    setBusy(true);
    try {
      const r = await api<Attempt>(`/api/attempts/${attempt.id}/submit`, { method: "POST" });
      setAttempt(r);
      setIndex(0);
      refreshIfOnline(router);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit");
    } finally {
      setBusy(false);
    }
  }, [attempt.id, router]);

  // Time limit: count down and hand in automatically when time is up.
  useEffect(() => {
    if (!attempt.deadlineAt || finished) return;
    const deadline = new Date(attempt.deadlineAt).getTime();
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= deadline) {
        clearInterval(t);
        void submit();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [attempt.deadlineAt, finished, submit]);
  const remaining = attempt.deadlineAt ? new Date(attempt.deadlineAt).getTime() - now : null;

  async function saveAnswer() {
    if (!q) return;
    setBusy(true);
    try {
      const body = q.type === "MCQ" ? { choice: picked } : { text: text.trim() || null, fileId };
      const r = await submitOrQueue<AttemptQuestion>(`/api/attempts/${attempt.id}/answers/${q.id}`, { ...body, clientId: newClientId() }, "Quiz answer", "PUT");
      if (r.queued) {
        toast.info("Saved offline; it will sync when you're back online.");
        setAttempt((a) => ({ ...a, questions: a.questions.map((x) => (x.id === q.id ? { ...x, answer: { choice: picked, text, fileId, correct: null, score: null, feedback: null } } : x)) }));
      } else if (r.result) {
        setAttempt((a) => ({ ...a, questions: a.questions.map((x) => (x.id === q.id ? r.result! : x)) }));
      }
      if (q.type === "LONG" && index < attempt.questions.length - 1) setIndex(index + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the answer");
    } finally {
      setBusy(false);
    }
  }

  if (finished) {
    const pending = attempt.status === "AWAITING_MARKING";
    return (
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardDescription>{pending ? "Multiple choice so far" : "Your score"}</CardDescription>
            <CardTitle className="figures text-[clamp(3.5rem,2.5rem+3vw,5.5rem)] leading-none" data-testid="quiz-score">
              {attempt.score ?? 0}/{attempt.maxScore ?? 0}
            </CardTitle>
            {pending && (
              <p className="text-sm text-muted-foreground">
                Your long answers are in the{" "}
                <Link className="underline" href={attempt.taskId ? `/inbox/${attempt.taskId}` : "/inbox"}>
                  Claude inbox
                </Link>{" "}
                to be marked against the mark scheme.
              </p>
            )}
          </CardHeader>
          <CardContent className="flex gap-2">
            <Button asChild>
              <Link href={`/quiz/${attempt.quiz.id}`}>Back to the quiz</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/quiz">All quizzes</Link>
            </Button>
          </CardContent>
        </Card>
        {attempt.questions.map((x) => (
          <Card key={x.id}>
            <CardHeader>
              <CardDescription>
                Question {x.position} · {x.topic.name} · {x.marks} mark{x.marks === 1 ? "" : "s"}
              </CardDescription>
              <CardTitle className="text-base font-medium">
                <QuizMarkdown>{x.prompt}</QuizMarkdown>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm">
              {x.type === "MCQ" ? (
                <OptionList q={x} picked={x.answer?.choice ?? null} onPick={() => {}} locked />
              ) : (
                <>
                  <p className="whitespace-pre-wrap rounded-lg bg-muted/50 p-3">{x.answer?.text || (x.answer?.fileId ? "(photo)" : "Not answered")}</p>
                  {x.answer?.score !== null && x.answer?.score !== undefined ? (
                    <div>
                      <Badge>
                        {x.answer.score}/{x.marks}
                      </Badge>
                      <QuizMarkdown className="mt-2">{x.answer.feedback}</QuizMarkdown>
                    </div>
                  ) : (
                    x.answer && <Badge variant="outline">Waiting for Claude</Badge>
                  )}
                  {x.markScheme && (
                    <div className="text-muted-foreground">
                      <p className="font-medium text-foreground">Mark scheme</p>
                      <QuizMarkdown>{x.markScheme}</QuizMarkdown>
                    </div>
                  )}
                </>
              )}
              {x.explanation && <QuizMarkdown className="text-muted-foreground">{x.explanation}</QuizMarkdown>}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!q) return null;
  const locked = q.type === "MCQ" && !!q.answer;
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <Progress value={(answered / attempt.questions.length) * 100} className="flex-1" aria-label="Questions answered" />
        <span className="text-sm text-muted-foreground tabular-nums">
          {answered}/{attempt.questions.length}
        </span>
        {remaining !== null && (
          <Badge variant={remaining < 60_000 ? "destructive" : "outline"} className="tabular-nums">
            <ClockIcon /> {formatClock(Math.max(0, remaining))}
          </Badge>
        )}
      </div>
      <Card>
        <CardHeader>
          <CardDescription>
            Question {q.position} of {attempt.questions.length} · {q.topic.name} · {q.marks} mark{q.marks === 1 ? "" : "s"}
          </CardDescription>
          <CardTitle className="text-lg font-medium" data-testid="quiz-prompt">
            <QuizMarkdown>{q.prompt}</QuizMarkdown>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {q.imageFileId && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/files/${q.imageFileId}/content`} alt="" className="max-h-80 rounded-xl bg-muted object-contain" />
          )}
          {q.type === "MCQ" ? (
            <>
              <OptionList q={q} picked={picked} onPick={setPicked} locked={locked} />
              {locked && q.answer && (
                <div className={cn("rounded-xl p-3 text-sm", q.answer.correct ? "bg-[color-mix(in_srgb,var(--positive)_18%,var(--card))]" : "bg-[color-mix(in_srgb,var(--destructive)_18%,var(--card))]")} role="status">
                  <strong>{q.answer.correct === null ? "Saved." : q.answer.correct ? "Right." : "Not quite."}</strong>
                  <QuizMarkdown className="mt-1">{q.explanation}</QuizMarkdown>
                </div>
              )}
              {!locked && (
                <div>
                  <Button onClick={saveAnswer} disabled={busy || picked === null}>
                    Check answer
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <Textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your answer…" aria-label="Your answer" />
              <div className="flex flex-wrap items-center gap-2">
                <UploadButton label={fileId ? "Replace photo" : "Add a photo of your answer"} defaultRole="MY_ANSWER" variant="outline" size="sm" onUploaded={(f) => f[0] && setFileId(f[0].id)} />
                {fileId && <span className="text-xs text-muted-foreground">Photo added</span>}
              </div>
              <p className="text-xs text-muted-foreground">Claude marks long answers against the mark scheme after you finish.</p>
              <div>
                <Button onClick={saveAnswer} disabled={busy || (!text.trim() && !fileId)}>
                  {q.answer ? "Update answer" : "Save answer"}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <ChevronLeftIcon /> Previous
        </Button>
        {index < attempt.questions.length - 1 ? (
          <Button variant="outline" onClick={() => setIndex(index + 1)}>
            Next <ChevronRightIcon />
          </Button>
        ) : (
          <Button onClick={submit} disabled={busy}>
            Finish quiz
          </Button>
        )}
      </div>
      {index < attempt.questions.length - 1 && answered > 0 && (
        <div className="text-center">
          <Button variant="link" onClick={submit} disabled={busy}>
            Finish now
          </Button>
        </div>
      )}
    </div>
  );
}
