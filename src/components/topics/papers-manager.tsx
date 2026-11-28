"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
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
import { paperUpdateSchema } from "@/lib/validation";

export interface PaperListItem {
  id: string;
  code: string;
  name: string;
  _count: { questions: number };
}

type PaperValues = z.infer<typeof paperUpdateSchema>;

export function PapersManager({ subjectId, papers }: { subjectId: string; papers: PaperListItem[] }) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PaperListItem | null>(null);
  const [deleting, setDeleting] = useState<PaperListItem | null>(null);

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  async function remove(paper: PaperListItem) {
    try {
      await api(`/api/papers/${paper.id}`, { method: "DELETE" });
      toast.success(`Deleted ${paper.code}`);
      setDeleting(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the paper");
    }
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={openNew}>
          <PlusIcon /> Add paper
        </Button>
      </div>
      {papers.length === 0 ? (
        <EmptyState
          title="No papers yet"
          description="Papers are optional, but help you see which paper a question came from."
          action={
            <Button onClick={openNew}>
              <PlusIcon /> Add the first paper
            </Button>
          }
        />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 pl-4">Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Questions</TableHead>
                <TableHead className="pr-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {papers.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-4 font-medium">{p.code}</TableCell>
                  <TableCell className="whitespace-normal">{p.name}</TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">{p._count.questions}</TableCell>
                  <TableCell className="pr-4">
                    <div className="flex justify-end gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${p.code}`}
                        onClick={() => {
                          setEditing(p);
                          setFormOpen(true);
                        }}
                      >
                        <PencilIcon />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Delete ${p.code}`} onClick={() => setDeleting(p)}>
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
            <DialogTitle>{editing ? "Edit paper" : "Add paper"}</DialogTitle>
            <DialogDescription>Paper codes must be unique within the subject.</DialogDescription>
          </DialogHeader>
          <PaperForm
            key={editing?.id ?? "new"}
            subjectId={subjectId}
            paper={editing}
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
        title={`Delete ${deleting?.code}?`}
        description={
          deleting && deleting._count.questions > 0
            ? `${deleting._count.questions} question(s) use this paper. They are kept, but will no longer have a paper.`
            : "This cannot be undone."
        }
        confirmLabel="Delete paper"
        onConfirm={() => deleting && remove(deleting)}
      />
    </>
  );
}

function PaperForm({
  subjectId,
  paper,
  onDone,
  onCancel,
}: {
  subjectId: string;
  paper: PaperListItem | null;
  onDone: () => void;
  onCancel: () => void;
}) {
  const form = useForm<PaperValues>({
    resolver: zodResolver(paperUpdateSchema),
    defaultValues: { code: paper?.code ?? "", name: paper?.name ?? "" },
  });

  async function onSubmit(data: PaperValues) {
    try {
      await api(paper ? `/api/papers/${paper.id}` : "/api/papers", {
        method: paper ? "PATCH" : "POST",
        body: paper ? data : { ...data, subjectId },
      });
      toast.success(paper ? "Paper updated" : "Paper added");
      onDone();
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) {
        for (const [f, message] of Object.entries(err.fields)) form.setError(f as keyof PaperValues, { message });
      }
      toast.error(err instanceof Error ? err.message : "Could not save the paper");
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <div className="grid grid-cols-[6rem_1fr] gap-4">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Code</FormLabel>
                <FormControl>
                  <Input placeholder="P1" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Paper 1: Multiple Choice" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {paper ? "Save changes" : "Add paper"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
