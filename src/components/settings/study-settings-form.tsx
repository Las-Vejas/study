"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { api, ClientApiError } from "@/lib/client-api";

export interface StudySettings {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  workPeriodsBeforeLongBreak: number;
  autoStartNext: boolean;
  countdownMinutes: number;
  soundEnabled: boolean;
  dailyGoalMinutes: number;
}

const NUMBER_FIELDS: { key: keyof StudySettings; label: string; suffix: string }[] = [
  { key: "workMinutes", label: "Focus", suffix: "min" },
  { key: "shortBreakMinutes", label: "Short break", suffix: "min" },
  { key: "longBreakMinutes", label: "Long break", suffix: "min" },
  { key: "workPeriodsBeforeLongBreak", label: "Focus periods before a long break", suffix: "" },
  { key: "countdownMinutes", label: "Default countdown", suffix: "min" },
];

export function StudySettingsForm({ initial }: { initial: StudySettings }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(Object.entries(initial).map(([k, v]) => [k, typeof v === "number" ? String(v) : v])),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await api("/api/settings", {
        method: "PATCH",
        body: Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === "string" ? Number(v) : v])),
      });
      toast.success("Settings saved");
      router.refresh();
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) setErrors(err.fields);
      toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-10">
      <Card>
        <CardHeader>
          <CardTitle>Timer</CardTitle>
          <CardDescription>Pomodoro durations. A running timer keeps the durations it started with.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {NUMBER_FIELDS.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={`set-${f.key}`}>
                {f.label}
                {f.suffix && <span className="text-muted-foreground"> ({f.suffix})</span>}
              </Label>
              <Input
                id={`set-${f.key}`}
                inputMode="numeric"
                value={String(values[f.key])}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                className="w-28"
              />
              {errors[f.key] && <p className="text-sm text-destructive">{errors[f.key]}</p>}
            </div>
          ))}
          <label className="flex items-center gap-3 text-sm sm:col-span-2">
            <Switch checked={values.autoStartNext as boolean} onCheckedChange={(c) => setValues((v) => ({ ...v, autoStartNext: c }))} />
            Start the next phase automatically
          </label>
          <label className="flex items-center gap-3 text-sm sm:col-span-2">
            <Switch checked={values.soundEnabled as boolean} onCheckedChange={(c) => setValues((v) => ({ ...v, soundEnabled: c }))} />
            Play a chime when a phase ends
          </label>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Daily goal</CardTitle>
          <CardDescription>Minutes of focused study per day. The weekly goal is 7 times this. 0 turns it off.</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            id="set-dailyGoalMinutes"
            aria-label="Daily goal in minutes"
            inputMode="numeric"
            value={String(values.dailyGoalMinutes)}
            onChange={(e) => setValues((v) => ({ ...v, dailyGoalMinutes: e.target.value }))}
            className="w-28"
          />
          {errors.dailyGoalMinutes && <p className="mt-1 text-sm text-destructive">{errors.dailyGoalMinutes}</p>}
        </CardContent>
      </Card>
      <div>
        <Button type="submit" disabled={saving}>
          Save study settings
        </Button>
      </div>
    </form>
  );
}
