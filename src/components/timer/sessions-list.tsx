"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontalIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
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

export function SessionsList({ sessions, showDate = false, emptyText = "No sessions yet." }: { sessions: SessionRow[]; showDate?: boolean; emptyText?: string }) {
  const user = useUser();
  const router = useRouter();
  const [editing, setEditing] = useState<SessionRow | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<SessionRow | null>(null);

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
          <PlusIcon /> Add session
        </Button>
      </div>
      {sessions.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="band-list">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-2.5">
              <span className="size-2.5 shrink-0" style={{ background: subjectColour(s.subject) }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {s.subject.name}
                  {s.topic && <span className="font-normal text-muted-foreground"> · {s.topic.number}. {s.topic.name}</span>}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {showDate && `${formatDate(s.startedAt, user.timeZone)}, `}
                  {formatTime(s.startedAt, user.timeZone)}–{formatTime(s.endedAt, user.timeZone)}
                  {s.mode && ` · ${MODE_LABELS[s.mode as TimerMode]}`}
                  {s.pomodoros > 0 && ` · ${s.pomodoros} 🍅`}
                  {s.note && ` · ${s.note}`}
                </p>
              </div>
              {s.origin === "MANUAL" && <Badge variant="outline">Added</Badge>}
              <span className="text-sm font-medium tabular-nums">{formatDuration(s.focusedSeconds)}</span>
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
    </div>
  );
}
