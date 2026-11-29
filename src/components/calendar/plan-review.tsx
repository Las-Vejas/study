"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, PencilIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useUser } from "@/components/user-context";
import type { BlockItem } from "@/lib/calendar-ui";
import { api } from "@/lib/client-api";
import { formatTime } from "@/lib/datetime-input";
import { dayKey } from "@/lib/timezone";
import { formatKey } from "@/lib/calendar-dates";
import { BlockDialog } from "./block-dialog";

interface Plan {
  id: string;
  title: string;
  rationale: string | null;
  status: "DRAFT" | "ACCEPTED" | "REJECTED";
  blocks: BlockItem[];
}

/** Claude's draft plan: tick the blocks to keep, edit any of them, then accept or reject. */
export function PlanReview({ plan }: { plan: Plan }) {
  const { timeZone: tz } = useUser();
  const router = useRouter();
  const [keep, setKeep] = useState<Set<string>>(() => new Set(plan.blocks.map((b) => b.id)));
  const [editing, setEditing] = useState<BlockItem | null>(null);
  const [busy, setBusy] = useState(false);
  const draft = plan.status === "DRAFT";
  const total = plan.blocks.filter((b) => keep.has(b.id)).reduce((a, b) => a + b.durationMinutes, 0);

  async function decide(action: "accept" | "reject") {
    setBusy(true);
    try {
      await api(`/api/plans/${plan.id}/${action}`, { body: action === "accept" ? { blockIds: [...keep] } : {} });
      toast.success(action === "accept" ? `Added ${keep.size} block${keep.size === 1 ? "" : "s"} to your calendar` : "Plan rejected");
      router.push("/calendar?view=agenda");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const days = [...new Set(plan.blocks.map((b) => dayKey(new Date(b.startsAt), tz)))];

  return (
    <div className="grid gap-6">
      {plan.rationale && (
        <Card>
          <CardHeader>
            <CardTitle>Why this plan</CardTitle>
            <CardDescription className="whitespace-pre-wrap">{plan.rationale}</CardDescription>
          </CardHeader>
        </Card>
      )}
      {!draft && <Badge className="w-fit">{plan.status === "ACCEPTED" ? "Accepted" : "Rejected"}</Badge>}
      <Card>
        <CardHeader>
          <CardTitle>{plan.blocks.length} proposed block{plan.blocks.length === 1 ? "" : "s"}</CardTitle>
          <CardDescription>
            {draft ? `Untick blocks you don't want. ${Math.round((total / 60) * 10) / 10} h selected.` : "This plan has been decided."}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5">
          {days.map((d) => (
            <section key={d}>
              <h3 className="mb-2 text-sm font-medium">{formatKey(d, { weekday: "long", day: "numeric", month: "long" })}</h3>
              <ul className="grid gap-1.5">
                {plan.blocks
                  .filter((b) => dayKey(new Date(b.startsAt), tz) === d)
                  .map((b) => (
                    <li key={b.id} className="flex items-start gap-3 rounded-xl bg-muted p-3">
                      {draft && (
                        <Checkbox
                          className="mt-0.5"
                          aria-label="Keep this block"
                          checked={keep.has(b.id)}
                          onCheckedChange={(c) =>
                            setKeep((s) => {
                              const n = new Set(s);
                              if (c === true) n.add(b.id);
                              else n.delete(b.id);
                              return n;
                            })
                          }
                        />
                      )}
                      <div className="min-w-0 flex-1 text-sm">
                        <p className="font-medium">
                          {formatTime(b.startsAt, tz)}–{formatTime(b.endsAt, tz)} · {b.subject.name}
                          {b.topic && <span className="font-normal text-muted-foreground"> · {b.topic.number}. {b.topic.name}</span>}
                        </p>
                        {b.notes && <p className="text-muted-foreground">{b.notes}</p>}
                      </div>
                      {draft && (
                        <Button size="icon" variant="ghost" aria-label="Edit block" onClick={() => setEditing(b)}>
                          <PencilIcon />
                        </Button>
                      )}
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </CardContent>
      </Card>
      {draft && (
        <div className="flex flex-wrap gap-2">
          <Button disabled={busy || keep.size === 0} onClick={() => decide("accept")}>
            <CheckIcon /> {keep.size === plan.blocks.length ? "Accept all" : `Accept ${keep.size} selected`}
          </Button>
          <Button variant="outline" disabled={busy} onClick={() => decide("reject")}>
            <XIcon /> Reject plan
          </Button>
        </div>
      )}
      {editing && <BlockDialog open block={editing} onOpenChange={(o) => !o && setEditing(null)} onSaved={() => router.refresh()} />}
    </div>
  );
}
