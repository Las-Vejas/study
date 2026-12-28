import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import Link from "next/link";
import { PlusIcon, SparklesIcon } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TASK_KIND_LABELS, TASK_STATUS_LABELS } from "@/lib/schemas/inbox";
import { formatDateTime } from "@/lib/timezone";
import { requireUser } from "@/server/auth";
import { listPlans } from "@/server/services/calendar";
import { listTasks } from "@/server/services/tasks";

export const metadata: Metadata = { title: "Claude inbox" };

type TaskList = Awaited<ReturnType<typeof listTasks>>;

function TaskRows({ tasks, tz }: { tasks: TaskList; tz: string }) {
  return (
    <ul className="rows">
      {tasks.map((t) => (
        <li key={t.id}>
          <Link href={`/inbox/${t.id}`} className="group flex items-center gap-3 py-3">
            <span className="w-12 shrink-0 text-muted-foreground">{t.label}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-[550] group-hover:underline">
                {TASK_KIND_LABELS[t.kind]}
                {t.test ? `, ${t.test.title}` : t.subject ? `, ${t.subject.name}` : ""}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {formatDateTime(t.createdAt, tz)}, {t.files.map((f) => f.name).join(", ")}
              </span>
            </span>
            <Badge variant={t.status === "NEEDS_REVIEW" ? "accent" : t.status === "FAILED" ? "destructive" : "outline"}>{TASK_STATUS_LABELS[t.status]}</Badge>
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
  const n = review.length + plans.length;
  return (
    <Screen
      title="Claude inbox"
      detail={empty ? "Marking, question extraction and revision plans" : [n && `${n} to review`, open.length && `${open.length} waiting for Claude`].filter(Boolean).join(", ") || "All done"}
      actions={
        <Button asChild>
          <Link href="/inbox/new">
            <PlusIcon /> New task
          </Link>
        </Button>
      }
    >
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
        <div className="grid gap-10">
          {n > 0 && (
            <Section title="Ready to review" note="Claude has finished these. Check them before they are saved.">
              <TaskRows tasks={review} tz={user.timeZone} />
              {plans.map((p) => (
                <Link key={p.id} href={`/calendar/plans/${p.id}`} className="group flex items-center gap-3 border-field-line py-3 not-first:border-t">
                  <span className="grid w-12 shrink-0">
                    <SparklesIcon aria-hidden className="text-primary-text" />
                  </span>
                  <span className="min-w-0 flex-1 truncate font-[550] group-hover:underline">Revision plan: {p.title}</span>
                  <Badge variant="accent">{p.blocks.length} blocks</Badge>
                </Link>
              ))}
            </Section>
          )}
          {open.length > 0 && (
            <Section title="Waiting for Claude" note="Open a task to copy the prompt for Claude.">
              <TaskRows tasks={open} tz={user.timeZone} />
            </Section>
          )}
          {recent.length > 0 && (
            <Section title="Recent">
              <TaskRows tasks={recent} tz={user.timeZone} />
            </Section>
          )}
        </div>
      )}
    </Screen>
  );
}
