"use client";

import { useCatalog } from "@/components/catalog-context";
import { TopicCombobox } from "@/components/topic-combobox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Subject select plus an optional topic picker for that subject. */
export function SubjectTopicPicker({
  subjectId,
  topicId,
  onChange,
  topicOptional = true,
  disabled,
  className,
  idPrefix = "pick",
}: {
  subjectId: string;
  topicId: string | null;
  onChange: (v: { subjectId: string; topicId: string | null }) => void;
  topicOptional?: boolean;
  disabled?: boolean;
  className?: string;
  idPrefix?: string;
}) {
  const catalog = useCatalog();
  const subject = catalog.find((s) => s.id === subjectId);
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-subject`}>Subject</Label>
        <Select value={subjectId} onValueChange={(v) => onChange({ subjectId: v, topicId: null })} disabled={disabled}>
          <SelectTrigger id={`${idPrefix}-subject`} className="w-full">
            <SelectValue placeholder="Choose a subject" />
          </SelectTrigger>
          <SelectContent>
            {catalog.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-topic`}>Topic{topicOptional ? " (optional)" : ""}</Label>
        <div className="flex min-w-0 items-center gap-1">
          <TopicCombobox
            id={`${idPrefix}-topic`}
            topics={subject?.topics ?? []}
            value={topicId ?? ""}
            onChange={(t) => onChange({ subjectId, topicId: t || null })}
            disabled={disabled || !subject}
            placeholder={topicOptional ? "Any topic" : "Choose a topic"}
          />
          {topicOptional && topicId && (
            <Button type="button" variant="ghost" size="sm" className="shrink-0 text-muted-foreground" onClick={() => onChange({ subjectId, topicId: null })}>
              Clear
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
