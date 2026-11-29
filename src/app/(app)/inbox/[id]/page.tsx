import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyPrompt } from "@/components/claude/copy-prompt";
import { TaskActions } from "@/components/inbox/task-actions";
import { DraftReview } from "@/components/inbox/draft-review";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FILE_ROLE_LABELS } from "@/lib/schemas/files";
import { TASK_KIND_LABELS, TASK_STATUS_LABELS } from "@/lib/schemas/inbox";
import { formatDateTime } from "@/lib/timezone";
import { ApiError } from "@/server/api";
import { requireUser } from "@/server/auth";
import { getDraft } from "@/server/services/marking";
import { shellFeatures } from "@/server/services/shell";
import { getTask } from "@/server/services/tasks";

export const metadata: Metadata = { title: "Task" };

export default async function TaskPage({ params }: PageProps<"/inbox/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const task = await getTask(user.id, id).catch((err) => {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  });
  const [features, draft] = await Promise.all([
    shellFeatures(user.id),
    task.drafts[0] ? getDraft(user.id, task.drafts[0].id) : null,
  ]);
  const waiting = task.status === "WAITING" || task.status === "IN_PROGRESS";
  return (
    <>
      <PageHeader
        title={`${task.label}: ${TASK_KIND_LABELS[task.kind]}`}
        description={
          <>
            {formatDateTime(task.createdAt, user.timeZone)}
            {task.subject && ` · ${task.subject.name}`}
            {task.test && (
              <>
                {" · "}
                <Link className="underline" href={`/tests/${task.test.id}`}>
                  {task.test.title}
                </Link>
              </>
            )}
          </>
        }
      >
        <Badge variant={task.status === "FAILED" ? "destructive" : "outline"} data-testid="task-status">
          {TASK_STATUS_LABELS[task.status]}
        </Badge>
        <TaskActions taskId={task.id} status={task.status} />
      </PageHeader>
      <div className="grid gap-6">
        {waiting && (
          <Card>
            <CardHeader>
              <CardTitle>Ask Claude</CardTitle>
              <CardDescription>
                Paste this into Claude (claude.ai, Claude Desktop or Claude Code) with the Study Tracker connector on. This page updates when Claude has finished; reload it.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CopyPrompt prompt={task.prompt} connected={features.claudeConnected} />
            </CardContent>
          </Card>
        )}
        {task.status === "FAILED" && task.error && (
          <Card>
            <CardHeader>
              <CardTitle>Claude couldn&apos;t do this</CardTitle>
              <CardDescription className="whitespace-pre-wrap">{task.error}</CardDescription>
            </CardHeader>
          </Card>
        )}
        {draft && <DraftReview draft={JSON.parse(JSON.stringify(draft))} />}
        <Card>
          <CardHeader>
            <CardTitle>Files</CardTitle>
            {task.instructions && <CardDescription className="whitespace-pre-wrap">Notes: {task.instructions}</CardDescription>}
          </CardHeader>
          <CardContent>
            <ul className="band-list">
              {task.files.map((f) => (
                <li key={f.id}>
                  <Link href={`/files/${f.id}`} className="flex items-center gap-3 py-2 text-sm hover:underline">
                    <span className="flex-1 truncate">{f.name}</span>
                    <Badge variant="outline">{FILE_ROLE_LABELS[f.role]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
            {task.markSchemeText && <p className="mt-3 text-sm whitespace-pre-wrap text-muted-foreground">Mark scheme: {task.markSchemeText}</p>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
