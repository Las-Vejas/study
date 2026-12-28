import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyPrompt } from "@/components/claude/copy-prompt";
import { TaskActions } from "@/components/inbox/task-actions";
import { DraftReview } from "@/components/inbox/draft-review";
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
    <Screen
      title={`${task.label}: ${TASK_KIND_LABELS[task.kind]}`}
      detail={
        <>
          <span data-testid="task-status">{TASK_STATUS_LABELS[task.status]}</span>, {formatDateTime(task.createdAt, user.timeZone)}
          {task.subject && `, ${task.subject.name}`}
          {task.test && (
            <>
              {", "}
              <Link className="underline" href={`/tests/${task.test.id}`}>
                {task.test.title}
              </Link>
            </>
          )}
        </>
      }
      actions={<TaskActions taskId={task.id} status={task.status} />}
      aside={
        <Section title="Files" note={task.instructions && <span className="whitespace-pre-wrap">Notes: {task.instructions}</span>} className="max-md:mt-10">
          <ul className="rows">
            {task.files.map((f) => (
              <li key={f.id}>
                <Link href={`/files/${f.id}`} className="group block py-2.5">
                  <span className="block truncate font-[550] group-hover:underline">{f.name}</span>
                  <span className="block text-xs text-muted-foreground">{FILE_ROLE_LABELS[f.role]}</span>
                </Link>
              </li>
            ))}
          </ul>
          {task.markSchemeText && <p className="mt-3 whitespace-pre-wrap text-muted-foreground">Mark scheme: {task.markSchemeText}</p>}
        </Section>
      }
    >
      <div className="grid gap-10">
        {waiting && (
          <Section
            title="Ask Claude"
            note="Paste this into Claude (claude.ai, Claude Desktop or Claude Code) with the Study Tracker connector on. When Claude has finished, reload this page."
          >
            <CopyPrompt prompt={task.prompt} connected={features.claudeConnected} />
          </Section>
        )}
        {task.status === "FAILED" && task.error && (
          <Section title="Claude couldn't do this">
            <p className="whitespace-pre-wrap text-muted-foreground">{task.error}</p>
          </Section>
        )}
        {draft && <DraftReview draft={JSON.parse(JSON.stringify(draft))} />}
      </div>
    </Screen>
  );
}
