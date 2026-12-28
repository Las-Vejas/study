"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { ArrowDownIcon, ArrowUpIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, ClientApiError } from "@/lib/client-api";
import { topicUpdateSchema } from "@/lib/validation";

export interface TopicListItem {
  id: string;
  number: number;
  name: string;
  level: string | null;
  _count: { questions: number };
}

type TopicFormOutput = z.output<typeof topicUpdateSchema>;
interface TopicFormValues {
  number: string;
  name: string;
  level: string;
}

/** `fromBracket`: how many topics Bracket has for this syllabus that are not here yet. */
export function TopicsManager({ subjectId, topics, fromBracket }: { subjectId: string; topics: TopicListItem[]; fromBracket: number }) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TopicListItem | null>(null);
  const [deleting, setDeleting] = useState<TopicListItem | null>(null);
  const [busy, setBusy] = useState(false);
  const nextNumber = topics.reduce((m, t) => Math.max(m, t.number), 0) + 1;

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  async function move(index: number, dir: -1 | 1) {
    const ids = topics.map((t) => t.id);
    const target = index + dir;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    setBusy(true);
    try {
      await api("/api/topics/reorder", { body: { subjectId, topicIds: ids } });
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not reorder");
    } finally {
      setBusy(false);
    }
  }

  async function addFromBracket() {
    setBusy(true);
    try {
      const { added } = await api<{ added: number }>("/api/topics/bracket", { body: { subjectId } });
      toast.success(`Added ${added} topic${added === 1 ? "" : "s"}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add the topics");
    } finally {
      setBusy(false);
      router.refresh();
    }
  }

  async function remove(topic: TopicListItem) {
    try {
      const force = topic._count.questions > 0;
      await api(`/api/topics/${topic.id}${force ? "?deleteQuestions=true" : ""}`, { method: "DELETE" });
      toast.success(`Deleted ${topic.name}`);
      setDeleting(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the topic");
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Use the arrows to reorder. Reordering renumbers topics from 1.
        </p>
        <div className="flex flex-wrap gap-2">
          {fromBracket > 0 && (
            <Button variant="outline" onClick={addFromBracket} disabled={busy}>
              Add {fromBracket} from Bracket
            </Button>
          )}
          <Button onClick={openNew}>
            <PlusIcon /> Add topic
          </Button>
        </div>
      </div>

      {topics.length === 0 ? (
        <EmptyState
          title="No topics yet"
          description="Add the syllabus topics for this subject, then log questions against them."
        />
      ) : (
        <div className="min-w-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Level</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Questions</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topics.map((t, i) => (
                <TableRow key={t.id}>
                  <TableCell className="text-muted-foreground">{t.number}</TableCell>
                  <TableCell className="whitespace-normal">
                    <Link href={`/topics/${t.id}`} className="hover:underline">
                      {t.name}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {t.level ? <Badge variant="outline">{t.level}</Badge> : null}
                  </TableCell>
                  <TableCell className="hidden text-right sm:table-cell">{t._count.questions}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-0.5">
                      <Button variant="ghost" size="icon-sm" aria-label="Move up" disabled={busy || i === 0} onClick={() => move(i, -1)}>
                        <ArrowUpIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Move down"
                        disabled={busy || i === topics.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        <ArrowDownIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${t.name}`}
                        onClick={() => {
                          setEditing(t);
                          setFormOpen(true);
                        }}
                      >
                        <PencilIcon />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Delete ${t.name}`} onClick={() => setDeleting(t)}>
                        <Trash2Icon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit topic" : "Add topic"}</DialogTitle>
            <DialogDescription>Topic numbers must be unique within the subject.</DialogDescription>
          </DialogHeader>
          <TopicForm
            key={editing?.id ?? "new"}
            subjectId={subjectId}
            topic={editing}
            nextNumber={nextNumber}
            onCancel={() => setFormOpen(false)}
            onDone={() => {
              setFormOpen(false);
              router.refresh();
            }}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description={
          deleting && deleting._count.questions > 0
            ? `This topic has ${deleting._count.questions} logged question(s). They will be permanently deleted too.`
            : "This cannot be undone."
        }
        confirmLabel={deleting && deleting._count.questions > 0 ? "Delete topic and questions" : "Delete topic"}
        onConfirm={() => deleting && remove(deleting)}
      />
    </>
  );
}

function TopicForm({
  subjectId,
  topic,
  nextNumber,
  onDone,
  onCancel,
}: {
  subjectId: string;
  topic: TopicListItem | null;
  nextNumber: number;
  onDone: () => void;
  onCancel: () => void;
}) {
  const form = useForm<TopicFormValues, unknown, TopicFormOutput>({
    resolver: zodResolver(topicUpdateSchema) as unknown as Resolver<TopicFormValues, unknown, TopicFormOutput>,
    defaultValues: {
      number: String(topic?.number ?? nextNumber),
      name: topic?.name ?? "",
      level: topic?.level ?? "",
    },
  });

  async function onSubmit(data: TopicFormOutput) {
    try {
      await api(topic ? `/api/topics/${topic.id}` : "/api/topics", {
        method: topic ? "PATCH" : "POST",
        body: topic ? data : { ...data, subjectId },
      });
      toast.success(topic ? "Topic updated" : "Topic added");
      onDone();
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) {
        for (const [f, message] of Object.entries(err.fields)) form.setError(f as keyof TopicFormValues, { message });
      }
      toast.error(err instanceof Error ? err.message : "Could not save the topic");
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <div className="grid grid-cols-[6rem_1fr] gap-4">
          <FormField
            control={form.control}
            name="number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Number</FormLabel>
                <FormControl>
                  <Input type="number" inputMode="numeric" min={1} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="level"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Level</FormLabel>
                <FormControl>
                  <Input placeholder="AS or A2 (optional)" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Kinematics" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {topic ? "Save changes" : "Add topic"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
