"use client";

import { useEffect, useState } from "react";
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { ACCENTS } from "@/lib/accent";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAccent } from "./use-accent";

const MODES = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
] as const;

/** Theme (light, dark, system) and accent colour, with a live preview. Saved on this device. */
export function AppearancePanel() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [accent, setAccent] = useAccent();
  // next-themes only knows the theme after mount.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Saved on this device. Other devices keep their own choice.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-8">
          <fieldset className="grid gap-3">
            <legend className="mb-3 text-base font-semibold">Theme</legend>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme">
              {MODES.map((m) => {
                const active = mounted && (theme ?? "system") === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTheme(m.value)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl bg-muted px-3 py-4 text-sm font-medium transition-[background-color,transform] duration-150 outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98]",
                      active && "bg-[color-mix(in_srgb,var(--primary)_16%,var(--card))] ring-2 ring-primary hover:bg-[color-mix(in_srgb,var(--primary)_16%,var(--card))]",
                    )}
                  >
                    <m.icon className="size-5" />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="grid gap-3">
            <legend className="mb-3 text-base font-semibold">Accent colour</legend>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7" role="radiogroup" aria-label="Accent colour">
              {ACCENTS.map((a) => {
                const active = accent === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setAccent(a.id)}
                    className={cn(
                      "group flex flex-col items-center gap-2 rounded-xl px-1 py-3 text-xs font-medium text-muted-foreground transition-[background-color,color,transform] duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97]",
                      active && "bg-muted text-foreground",
                    )}
                  >
                    <span
                      className="flex size-9 items-center justify-center rounded-full transition-transform duration-150 group-hover:scale-110"
                      style={{ background: dark ? a.swatchDark : a.swatch }}
                    >
                      {active && <CheckIcon className={cn("size-4", a.id === "graphite" && dark ? "text-black" : "text-white")} />}
                    </span>
                    {a.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2" aria-label="Preview">
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>How buttons, progress and highlights look.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5">
          <div>
            <p className="text-sm text-muted-foreground">This week</p>
            <p className="figures text-5xl leading-none">2 h 40 min</p>
            <Progress value={38} className="mt-3" aria-label="Preview progress" />
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-[color-mix(in_srgb,var(--primary)_14%,var(--card))] p-3 text-sm">
            <span className="flex-1">Claude marked your answer.</span>
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">Ready</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button tabIndex={-1}>Start studying</Button>
            <Button tabIndex={-1} variant="outline">
              Calendar
            </Button>
            <Button tabIndex={-1} variant="link">
              Add one
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
