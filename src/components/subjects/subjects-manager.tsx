"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { MoreHorizontalIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { api, ClientApiError } from "@/lib/client-api";
import { subjectSchema, type SubjectInput } from "@/lib/validation";
import { subjectColour } from "@/lib/subject-colour";

export interface SubjectListItem {
  id: string;
  name: string;
  code: string | null;
  level: string | null;
  colour: string | null;
  targetGrade?: string | null;
  targetPercent?: number | null;
  _count: { topics: number; papers: number; questions: number };
}

interface FormValues {
  name: string;
  code: string;
  level: string;
  colour: string;
  targetGrade: string;
  targetPercent: string;
}

export function SubjectsManager({ subjects }: { subjects: SubjectListItem[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<SubjectListItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<SubjectListItem | null>(null);

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  async function remove(subject: SubjectListItem) {
    try {
      const force = subject._count.questions > 0;
      await api(`/api/subjects/${subject.id}${force ? "?deleteQuestions=true" : ""}`, { method: "DELETE" });
      toast.success(`Deleted ${subject.name}`);
      setDeleting(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the subject");
    }
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={openNew}>
          <PlusIcon /> Add subject
        </Button>
      </div>

      {subjects.length === 0 ? (
        <EmptyState
          title="No subjects yet"
          description="Add a subject to start logging past paper questions."
          action={
            <Button onClick={openNew}>
              <PlusIcon /> Add your first subject
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <Card key={s.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <span className="size-3 shrink-0 rounded-full" style={{ background: subjectColour(s) }} />
                      <span className="truncate">{s.name}</span>
                    </CardTitle>
                    <CardDescription>
                      {[s.level, s.code].filter(Boolean).join(" · ") || "No code or level"}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${s.name}`}>
                        <MoreHorizontalIcon />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setEditing(s);
                          setFormOpen(true);
                        }}
                      >
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/topics?subject=${s.id}`}>Manage topics and papers</Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => setDeleting(s)}>
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Badge variant="secondary">{s._count.topics} topics</Badge>
                <Badge variant="secondary">{s._count.papers} papers</Badge>
                <Badge variant="secondary">{s._count.questions} questions</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit subject" : "Add subject"}</DialogTitle>
            <DialogDescription>Name is required. Code, level and colour are optional.</DialogDescription>
          </DialogHeader>
          <SubjectForm
            key={editing?.id ?? "new"}
            subject={editing}
            onDone={() => {
              setFormOpen(false);
              router.refresh();
            }}
            onCancel={() => setFormOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description={
          deleting && deleting._count.questions > 0
            ? `This subject has ${deleting._count.questions} logged question(s). Deleting it also permanently deletes those questions, its topics and its papers.`
            : "This deletes the subject with its topics and papers. This cannot be undone."
        }
        confirmLabel={deleting && deleting._count.questions > 0 ? "Delete subject and questions" : "Delete subject"}
        onConfirm={() => deleting && remove(deleting)}
      />
    </>
  );
}

function SubjectForm({
  subject,
  onDone,
  onCancel,
}: {
  subject: SubjectListItem | null;
  onDone: () => void;
  onCancel: () => void;
}) {
  const form = useForm<FormValues, unknown, SubjectInput>({
    resolver: zodResolver(subjectSchema) as unknown as Resolver<FormValues, unknown, SubjectInput>,
    defaultValues: {
      name: subject?.name ?? "",
      code: subject?.code ?? "",
      level: subject?.level ?? "",
      colour: subject?.colour ?? "#2563eb",
      targetGrade: subject?.targetGrade ?? "",
      targetPercent: subject?.targetPercent != null ? String(subject.targetPercent) : "",
    },
  });

  async function onSubmit(data: SubjectInput) {
    try {
      await api(subject ? `/api/subjects/${subject.id}` : "/api/subjects", {
        method: subject ? "PATCH" : "POST",
        body: data,
      });
      toast.success(subject ? "Subject updated" : "Subject added");
      onDone();
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) {
        for (const [f, message] of Object.entries(err.fields)) form.setError(f as keyof FormValues, { message });
      }
      toast.error(err instanceof Error ? err.message : "Could not save the subject");
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Chemistry" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Code</FormLabel>
                <FormControl>
                  <Input placeholder="9701" {...field} />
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
                  <Input placeholder="A Level" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="colour"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Colour</FormLabel>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Pick colour"
                  className="h-8 w-10 cursor-pointer rounded-md border bg-transparent p-0.5"
                  value={field.value || "#2563eb"}
                  onChange={field.onChange}
                />
                <FormControl>
                  <Input placeholder="#2563eb" {...field} />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="targetGrade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target grade</FormLabel>
                <FormControl>
                  <Input placeholder="A" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="targetPercent"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target %</FormLabel>
                <FormControl>
                  <Input placeholder="80" inputMode="numeric" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <p className="-mt-2 text-xs text-muted-foreground">The target is shown as a line on the Progress → Tests chart.</p>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {subject ? "Save changes" : "Add subject"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
