"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontalIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Section } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useUser } from "@/components/user-context";
import { api } from "@/lib/client-api";
import { formatTime } from "@/lib/datetime-input";
import { formatDuration, MODE_LABELS, type TimerMode } from "@/lib/timer";
import { formatDate } from "@/lib/timezone";
import { SessionDialog, type SessionRow } from "./session-dialog";
import { subjectColour } from "@/lib/subject-colour";

/** Timed sessions and time added by hand, with a heading and an add button. */
export function SessionsList({
  title,
  sessions,
  showDate = false,
  emptyText = "No sessions yet.",
}: {
  title: string;
  sessions: SessionRow[];
  showDate?: boolean;
  emptyText?: string;
}) {
  const user = useUser();
  const router = useRouter();
  const [editing, setEditing] = useState<SessionRow | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<SessionRow | null>(null);

  return (
    <Section
      title={title}
      action={
        <Button variant="ghost" size="sm" onClick={() => setAdding(true)}>
          <PlusIcon /> Add session
        </Button>
      }
    >
      {sessions.length === 0 ? (
        <p className="text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="rows">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-3.5 py-2">
              <span aria-hidden className="h-9 w-1 shrink-0 rounded-full" style={{ background: subjectColour(s.subject) }} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-[550]">{s.subject.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {showDate && `${formatDate(s.startedAt, user.timeZone)}, `}
                  {[
                    `${formatTime(s.startedAt, user.timeZone)} to ${formatTime(s.endedAt, user.timeZone)}`,
                    s.topic?.name,
                    s.mode && (s.pomodoros > 0 ? `${s.pomodoros} pomodoro${s.pomodoros === 1 ? "" : "s"}` : MODE_LABELS[s.mode as TimerMode].toLowerCase()),
                    s.note,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
              {s.origin === "RECALL" && <Badge variant="outline">Recall</Badge>}
              {s.origin === "MANUAL" && <Badge variant="outline">Added</Badge>}
              <span className="font-[550]">{formatDuration(s.focusedSeconds)}</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="icon" variant="ghost" aria-label="Session actions">
                    <MoreHorizontalIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => setEditing(s)}>Edit</DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(s)}>
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
      )}
      {adding && <SessionDialog open onOpenChange={setAdding} />}
      {editing && <SessionDialog open session={editing} onOpenChange={(o) => !o && setEditing(null)} />}
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this session?"
        description="Its study time is removed from your stats."
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!deleting) return;
          await api(`/api/sessions/${deleting.id}`, { method: "DELETE" });
          toast.success("Session deleted");
          setDeleting(null);
          router.refresh();
        }}
      />
    </Section>
  );
}
