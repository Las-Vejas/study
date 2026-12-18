"use client";

import { refreshIfOnline } from "@/lib/safe-refresh";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type Control, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TopicCombobox } from "@/components/topic-combobox";
import { api, ClientApiError } from "@/lib/client-api";
import { newClientId, submitOrQueue } from "@/lib/offline-client";
import { COMMAND_WORDS, MISTAKE_LABELS, MISTAKE_TYPES, type MistakeTypeValue } from "@/lib/constants";
import type { CatalogSubject, QuestionRow } from "@/lib/types";
import { questionSchema, type QuestionInput } from "@/lib/validation";

const LAST_USED_KEY = "study-tracker:last-question";
const NO_PAPER = "__none__";

/** Form state is kept as strings; the zod schema coerces numbers on submit. */
interface FormValues {
  subjectId: string;
  paperId: string;
  topicId: string;
  session: string;
  variant: string;
  questionNumber: string;
  subtopic: string;
  marks: string;
  scoreGained: string;
  commandWord: string;
  mistakeType: MistakeTypeValue;
  notes: string;
  testId?: string;
}

interface Defaults {
  subjectId?: string;
  topicId?: string;
  /** Link the new question to this test (not shown in the form). */
  testId?: string;
}

interface QuestionDialogApi {
  openNew: (defaults?: Defaults) => void;
  openEdit: (question: QuestionRow) => void;
}

const QuestionDialogContext = createContext<QuestionDialogApi | null>(null);

export function useQuestionDialog() {
  const ctx = useContext(QuestionDialogContext);
  if (!ctx) throw new Error("useQuestionDialog must be used inside QuestionDialogProvider");
  return ctx;
}

function readLastUsed(): Partial<Pick<FormValues, "subjectId" | "paperId" | "session">> {
  try {
    return JSON.parse(localStorage.getItem(LAST_USED_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function emptyValues(catalog: CatalogSubject[], defaults: Defaults = {}): FormValues {
  const last = readLastUsed();
  const subjectId =
    defaults.subjectId ?? (catalog.some((s) => s.id === last.subjectId) ? last.subjectId! : (catalog[0]?.id ?? ""));
  const subject = catalog.find((s) => s.id === subjectId);
  const paperId = subject?.papers.some((p) => p.id === last.paperId) ? last.paperId! : "";
  return {
    subjectId,
    paperId,
    topicId: defaults.topicId ?? "",
    ...(defaults.testId ? { testId: defaults.testId } : {}),
    session: last.subjectId === subjectId ? (last.session ?? "") : "",
    variant: "",
    questionNumber: "",
    subtopic: "",
    marks: "",
    scoreGained: "",
    commandWord: "",
    mistakeType: "NONE",
    notes: "",
  };
}

function valuesFromQuestion(q: QuestionRow): FormValues {
  return {
    subjectId: q.subjectId,
    paperId: q.paperId ?? "",
    topicId: q.topicId,
    session: q.session,
    variant: q.variant,
    questionNumber: q.questionNumber,
    subtopic: q.subtopic ?? "",
    marks: String(q.marks),
    scoreGained: String(q.scoreGained),
    commandWord: q.commandWord ?? "",
    mistakeType: q.mistakeType,
    notes: q.notes ?? "",
  };
}

export function QuestionDialogProvider({
  catalog,
  children,
}: {
  catalog: CatalogSubject[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<QuestionRow | null>(null);
  const [initial, setInitial] = useState<FormValues | null>(null);

  const openNew = useCallback(
    (defaults?: Defaults) => {
      setEditing(null);
      setInitial(emptyValues(catalog, defaults));
      setOpen(true);
    },
    [catalog],
  );
  const openEdit = useCallback((q: QuestionRow) => {
    setEditing(q);
    setInitial(valuesFromQuestion(q));
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ openNew, openEdit }), [openNew, openEdit]);

  return (
    <QuestionDialogContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit question" : "Log a question"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update the details of this question." : "Record a past paper question and your score."}
            </DialogDescription>
          </DialogHeader>
          {initial && (
            <QuestionForm
              key={editing?.id ?? "new"}
              catalog={catalog}
              initial={initial}
              questionId={editing?.id}
              onDone={() => setOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </QuestionDialogContext.Provider>
  );
}

function QuestionForm({
  catalog,
  initial,
  questionId,
  onDone,
}: {
  catalog: CatalogSubject[];
  initial: FormValues;
  questionId?: string;
  onDone: () => void;
}) {
  const router = useRouter();
  const form = useForm<FormValues, unknown, QuestionInput>({
    resolver: zodResolver(questionSchema) as unknown as Resolver<FormValues, unknown, QuestionInput>,
    defaultValues: initial,
  });
  const subjectId = useWatch({ control: form.control, name: "subjectId" });
  const subject = catalog.find((s) => s.id === subjectId);
  const marks = useWatch({ control: form.control, name: "marks" });

  // When the subject changes, clear a topic/paper that belongs to another subject.
  useEffect(() => {
    const { topicId, paperId } = form.getValues();
    if (topicId && !subject?.topics.some((t) => t.id === topicId)) form.setValue("topicId", "");
    if (paperId && !subject?.papers.some((p) => p.id === paperId)) form.setValue("paperId", "");
  }, [subject, form]);

  async function onSubmit(data: QuestionInput) {
    try {
      let queued = false;
      if (questionId) await api(`/api/questions/${questionId}`, { method: "PUT", body: data });
      else queued = (await submitOrQueue("/api/questions", { ...data, clientId: newClientId() }, "Logged question")).queued;
      localStorage.setItem(
        LAST_USED_KEY,
        JSON.stringify({ subjectId: data.subjectId, paperId: data.paperId ?? "", session: data.session }),
      );
      toast.success(questionId ? "Question updated" : queued ? "Saved offline. It will sync when you're back online." : "Question logged");
      onDone();
      refreshIfOnline(router);
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) {
        for (const [field, message] of Object.entries(err.fields)) {
          form.setError(field as keyof FormValues, { message });
        }
      }
      toast.error(err instanceof Error ? err.message : "Could not save the question");
    }
  }

  if (catalog.length === 0) {
    return (
      <div className="space-y-3 text-sm">
        <p className="text-muted-foreground">Add a subject before logging questions.</p>
        <Button asChild onClick={onDone}>
          <Link href="/subjects">Add a subject</Link>
        </Button>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <FormField
          control={form.control}
          name="subjectId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subject</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a subject" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {catalog.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="paperId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Paper</FormLabel>
              <Select
                value={field.value || NO_PAPER}
                onValueChange={(v) => field.onChange(v === NO_PAPER ? "" : v)}
              >
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="No paper" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={NO_PAPER}>No paper</SelectItem>
                  {subject?.papers.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.code} · {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="topicId"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Topic</FormLabel>
              <FormControl>
                <TopicCombobox
                  topics={subject?.topics ?? []}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={!subject || subject.topics.length === 0}
                  invalid={!!fieldState.error}
                  placeholder={!subject ? "Choose a subject first" : subject.topics.length === 0 ? "No topics yet" : "Choose a topic"}
                />
              </FormControl>
              {subject && subject.topics.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  {subject.name} has no topics yet.{" "}
                  <Link className="text-primary-text underline-offset-4 hover:underline" href={`/topics?subject=${subject.id}`} onClick={onDone}>
                    Add topics
                  </Link>
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
        <TextField control={form.control} name="session" label="Session" placeholder="June 2023" />
        <TextField control={form.control} name="variant" label="Variant" placeholder="Variant 2 (optional)" />
        <TextField control={form.control} name="questionNumber" label="Question number" placeholder="3(b)" />
        <TextField control={form.control} name="subtopic" label="Subtopic" placeholder="Optional" />
        <TextField control={form.control} name="marks" label="Marks available" inputMode="numeric" type="number" min={1} />
        <TextField
          control={form.control}
          name="scoreGained"
          label="Score gained"
          inputMode="numeric"
          type="number"
          min={0}
          max={marks ? Number(marks) : undefined}
        />
        <FormField
          control={form.control}
          name="commandWord"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Command word</FormLabel>
              <FormControl>
                <Input list="command-words" placeholder="Explain, Calculate…" {...field} />
              </FormControl>
              <datalist id="command-words">
                {COMMAND_WORDS.map((w) => (
                  <option key={w} value={w} />
                ))}
              </datalist>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="mistakeType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mistake type</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {MISTAKE_TYPES.map((m) => (
                    <SelectItem key={m} value={m}>
                      {MISTAKE_LABELS[m]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea rows={3} placeholder="What went wrong, what to remember…" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <DialogFooter className="sm:col-span-2">
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving…" : questionId ? "Save changes" : "Log question"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

function TextField({
  control,
  name,
  label,
  ...inputProps
}: {
  control: Control<FormValues, unknown, QuestionInput>;
  name: "session" | "variant" | "questionNumber" | "subtopic" | "marks" | "scoreGained";
  label: string;
} & React.ComponentProps<typeof Input>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input {...inputProps} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function NewQuestionButton({
  defaults,
  ...props
}: { defaults?: Defaults } & React.ComponentProps<typeof Button>) {
  const { openNew } = useQuestionDialog();
  return <Button onClick={() => openNew(defaults)} {...props} />;
}
