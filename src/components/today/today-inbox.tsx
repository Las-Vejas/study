import Link from "next/link";
import { InboxIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TASK_KIND_LABELS, TASK_STATUS_LABELS } from "@/lib/schemas/inbox";
import { listTasks } from "@/server/services/tasks";
import { DraftBanner } from "./today-extras";

/** Claude inbox items and drafts waiting for review. */
export async function TodayInbox({ user, drafts }: { user: { id: string }; drafts: { id: string; title: string; blocks: number }[] }) {
  const [review, open] = await Promise.all([listTasks(user.id, { status: "NEEDS_REVIEW" }), listTasks(user.id, { status: "open" })]);
  if (drafts.length + review.length + open.length === 0) return null;
  return (
    <div className="mt-2 grid gap-2">
      <DraftBanner drafts={drafts} />
      {[...review, ...open].slice(0, 5).map((t) => (
        <Link key={t.id} href={`/inbox/${t.id}`} className="group flex items-center gap-3 rounded-2xl bg-card p-3.5 text-base transition-colors hover:bg-muted">
          <InboxIcon className="size-4 text-muted-foreground" />
          <span className="flex-1 truncate">
            <span className="figures text-muted-foreground">{t.label}</span> {TASK_KIND_LABELS[t.kind]}
            {t.test ? ` · ${t.test.title}` : ""}
          </span>
          <Badge variant={t.status === "NEEDS_REVIEW" ? "default" : "outline"}>{TASK_STATUS_LABELS[t.status]}</Badge>
        </Link>
      ))}
    </div>
  );
}
