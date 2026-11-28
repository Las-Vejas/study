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
    <div className="mt-6 grid gap-2">
      <DraftBanner drafts={drafts} />
      {[...review, ...open].slice(0, 5).map((t) => (
        <Link key={t.id} href={`/inbox/${t.id}`} className="flex items-center gap-3 rounded-xl border bg-card p-3 text-sm hover:bg-muted/50">
          <InboxIcon className="size-4 text-muted-foreground" />
          <span className="flex-1 truncate">
            <span className="font-mono text-xs text-muted-foreground">{t.label}</span> {TASK_KIND_LABELS[t.kind]}
            {t.test ? ` · ${t.test.title}` : ""}
          </span>
          <Badge variant={t.status === "NEEDS_REVIEW" ? "default" : "outline"}>{TASK_STATUS_LABELS[t.status]}</Badge>
        </Link>
      ))}
    </div>
  );
}
