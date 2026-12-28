"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, PencilIcon } from "lucide-react";
import { toast } from "sonner";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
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
    <Screen
      title={plan.title}
      detail={draft ? `${Math.round((total / 60) * 10) / 10} h in ${keep.size} block${keep.size === 1 ? "" : "s"}` : plan.status === "ACCEPTED" ? "Accepted" : "Rejected"}
      actions={
        draft && (
          <>
            <Button variant="outline" disabled={busy} onClick={() => decide("reject")}>
              Reject
            </Button>
            <Button disabled={busy || keep.size === 0} onClick={() => decide("accept")}>
              <CheckIcon /> {keep.size === plan.blocks.length ? "Accept all" : `Accept ${keep.size}`}
            </Button>
          </>
        )
      }
      aside={
        plan.rationale && (
          <Section title="Why this plan" className="max-md:mt-10">
            <p className="whitespace-pre-wrap text-muted-foreground">{plan.rationale}</p>
          </Section>
        )
      }
    >
      <div className="grid gap-7">
        {draft && <p className="text-muted-foreground">Untick the blocks you don&apos;t want. Nothing is on your calendar until you accept.</p>}
        {days.map((d) => (
          <section key={d}>
            <h2 className="mb-1 text-[17px]">{formatKey(d, { weekday: "long", day: "numeric", month: "long" })}</h2>
            <ul className="rows">
              {plan.blocks
                .filter((b) => dayKey(new Date(b.startsAt), tz) === d)
                .map((b) => (
                  <li key={b.id} className="flex items-center gap-3.5 py-2.5">
                    {draft && (
                      <Checkbox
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
                    <span className="w-11 shrink-0 text-muted-foreground">{formatTime(b.startsAt, tz)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-[550]">{b.topic?.name ?? b.subject.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {b.subject.name}, {b.durationMinutes} min{b.notes && `, ${b.notes}`}
                      </p>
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
      </div>
      {editing && <BlockDialog open block={editing} onOpenChange={(o) => !o && setEditing(null)} onSaved={() => router.refresh()} />}
    </Screen>
  );
}
