"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MISTAKE_LABELS, MISTAKE_TYPES } from "@/lib/constants";
import type { CatalogSubject } from "@/lib/types";

const ANY = "__any__";

export function QuestionFilters({ catalog }: { catalog: CatalogSubject[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const subjectId = params.get("subject");
  const subject = catalog.find((s) => s.id === subjectId);
  const [minScore, setMinScore] = useState(params.get("min") ?? "");
  const [maxScore, setMaxScore] = useState(params.get("max") ?? "");

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    next.delete("page"); // other questions match now, so start from the first page
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "" || v === ANY) next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function applyRange(e: React.FormEvent) {
    e.preventDefault();
    // Also runs when a field is left without a change.
    if (minScore === (params.get("min") ?? "") && maxScore === (params.get("max") ?? "")) return;
    update({ min: minScore, max: maxScore });
  }

  const topic = subject?.topics.find((t) => t.id === params.get("topic"));
  const paper = subject?.papers.find((p) => p.id === params.get("paper"));
  const mistake = MISTAKE_TYPES.find((m) => m === params.get("mistake"));

  const hasFilters = ["subject", "topic", "paper", "mistake", "min", "max", "sort"].some((k) => params.has(k));

  return (
    <div className="mb-7 grid grid-cols-2 gap-x-3 gap-y-3.5 lg:grid-cols-3">
      <Field label="Subject">
        <Select
          value={subjectId ?? ANY}
          onValueChange={(v) => update({ subject: v, topic: null, paper: null })}
        >
          <SelectTrigger className="w-full" aria-label="Filter by subject">
            <SelectValue>{subject?.name ?? "All subjects"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>All subjects</SelectItem>
            {catalog.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field label="Topic">
        <Select value={params.get("topic") ?? ANY} onValueChange={(v) => update({ topic: v })} disabled={!subject}>
          <SelectTrigger className="w-full" aria-label="Filter by topic">
            <SelectValue>{topic ? `${topic.number}. ${topic.name}` : subject ? "All topics" : "Choose a subject first"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>{subject ? "All topics" : "Choose a subject first"}</SelectItem>
            {subject?.topics.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.number}. {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field label="Paper">
        <Select value={params.get("paper") ?? ANY} onValueChange={(v) => update({ paper: v })} disabled={!subject}>
          <SelectTrigger className="w-full" aria-label="Filter by paper">
            <SelectValue>{paper?.code ?? (subject ? "All papers" : "Choose a subject first")}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>{subject ? "All papers" : "Choose a subject first"}</SelectItem>
            {subject?.papers.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field label="Mistake type">
        <Select value={params.get("mistake") ?? ANY} onValueChange={(v) => update({ mistake: v })}>
          <SelectTrigger className="w-full" aria-label="Filter by mistake type">
            <SelectValue>{mistake ? MISTAKE_LABELS[mistake] : "Any mistake"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Any mistake</SelectItem>
            {MISTAKE_TYPES.map((m) => (
              <SelectItem key={m} value={m}>
                {MISTAKE_LABELS[m]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <form onSubmit={applyRange} className="grid min-w-0 gap-1.5">
        <Label>Score range (%)</Label>
        <div className="flex items-center gap-1.5">
          <Input
            aria-label="Minimum score percent"
            type="number"
            inputMode="numeric"
            className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            min={0}
            max={100}
            placeholder="0"
            value={minScore}
            onChange={(e) => setMinScore(e.target.value)}
            onBlur={applyRange}
          />
          <span className="text-muted-foreground">to</span>
          <Input
            aria-label="Maximum score percent"
            type="number"
            inputMode="numeric"
            className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            min={0}
            max={100}
            placeholder="100"
            value={maxScore}
            onChange={(e) => setMaxScore(e.target.value)}
            onBlur={applyRange}
          />
        </div>
      </form>
      <Field label="Sort">
        <div className="flex gap-1.5">
          <Select value={params.get("sort") ?? "newest"} onValueChange={(v) => update({ sort: v === "newest" ? null : v })}>
            <SelectTrigger className="w-full" aria-label="Sort by date">
              <SelectValue>{params.get("sort") === "oldest" ? "Oldest first" : "Newest first"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
            </SelectContent>
          </Select>
          {hasFilters && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Clear filters"
              onClick={() => {
                setMinScore("");
                setMaxScore("");
                router.push(pathname);
              }}
            >
              <XIcon />
            </Button>
          )}
        </div>
      </Field>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
