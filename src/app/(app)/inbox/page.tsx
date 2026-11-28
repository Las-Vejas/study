import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon, SparklesIcon } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TASK_KIND_LABELS, TASK_STATUS_LABELS } from "@/lib/schemas/inbox";
import { formatDateTime } from "@/lib/timezone";
import { requireUser } from "@/server/auth";
import { listPlans } from "@/server/services/calendar";
import { listTasks } from "@/server/services/tasks";

export const metadata: Metadata = { title: "Claude inbox" };

type TaskList = Awaited<ReturnType<typeof listTasks>>;

function TaskRows({ tasks, tz }: { tasks: TaskList; tz: string }) {
  return (
    <ul className="divide-y">
      {tasks.map((t) => (
        <li key={t.id}>
          <Link href={`/inbox/${t.id}`} className="flex items-center gap-3 rounded-lg px-1 py-3 hover:bg-muted/50">
            <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">{t.label}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                {TASK_KIND_LABELS[t.kind]}
                {t.test ? ` · ${t.test.title}` : t.subject ? ` · ${t.subject.name}` : ""}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {formatDateTime(t.createdAt, tz)} · {t.files.map((f) => f.name).join(", ")}
              </span>
            </span>
            <Badge variant={t.status === "NEEDS_REVIEW" ? "default" : t.status === "FAILED" ? "destructive" : "outline"}>{TASK_STATUS_LABELS[t.status]}</Badge>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function InboxPage() {
  const user = await requireUser();
  const [open, review, recent, plans] = await Promise.all([
    listTasks(user.id, { status: "open" }),
    listTasks(user.id, { status: "NEEDS_REVIEW" }),
    Promise.all([listTasks(user.id, { status: "DONE" }), listTasks(user.id, { status: "FAILED" })]).then(([a, b]) =>
      [...a, ...b].sort((x, y) => y.updatedAt.getTime() - x.updatedAt.getTime()).slice(0, 10),
    ),
    listPlans(user.id, { status: "DRAFT" }),
  ]);
  const empty = open.length + review.length + recent.length + plans.length === 0;
  return (
    <>
      <PageHeader title="Claude inbox" description="Work for Claude: marking, extracting questions and revision plans. Claude picks it up through the Study Tracker connector.">
        <Button asChild>
          <Link href="/inbox/new">
            <PlusIcon /> New task
          </Link>
        </Button>
      </PageHeader>
      {empty ? (
        <EmptyState
          title="Nothing in your inbox"
          description="Upload a photo or PDF of your answers and Claude will mark it. The marks come back here for you to check."
          action={
            <Button asChild>
              <Link href="/inbox/new">
                <PlusIcon /> Mark something
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6">
          {(review.length > 0 || plans.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle>Ready to review</CardTitle>
                <CardDescription>Claude has finished these. Check them before they are saved.</CardDescription>
              </CardHeader>
              <CardContent>
                <TaskRows tasks={review} tz={user.timeZone} />
                {plans.map((p) => (
                  <Link key={p.id} href={`/calendar/plans/${p.id}`} className="flex items-center gap-3 rounded-lg px-1 py-3 hover:bg-muted/50">
                    <SparklesIcon className="size-4 text-primary" />
                    <span className="flex-1 text-sm font-medium">Revision plan: {p.title}</span>
                    <Badge>{p.blocks.length} blocks</Badge>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
          {open.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Waiting for Claude</CardTitle>
                <CardDescription>Open a task to copy the prompt for Claude.</CardDescription>
              </CardHeader>
              <CardContent>
                <TaskRows tasks={open} tz={user.timeZone} />
              </CardContent>
            </Card>
          )}
          {recent.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent</CardTitle>
              </CardHeader>
              <CardContent>
                <TaskRows tasks={recent} tz={user.timeZone} />
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
