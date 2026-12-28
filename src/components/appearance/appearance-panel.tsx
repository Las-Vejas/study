"use client";

import { useEffect, useState } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Section } from "@/components/section";
import { Thumb } from "@/components/thumb";

const MODES = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
] as const;

/** Light, dark or whatever the device uses. Saved on this device. */
export function AppearancePanel() {
  const { theme, setTheme } = useTheme();
  // next-themes only knows the theme after mount.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  return (
    <Section title="Theme" note="Saved on this device. Other devices keep their own choice.">
      <Thumb current="[aria-checked=true]" role="radiogroup" aria-label="Theme" className="flex max-w-[460px] rounded-xl bg-muted p-1">
        {MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            role="radio"
            aria-checked={mounted && (theme ?? "system") === m.value}
            onClick={() => setTheme(m.value)}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-md font-[550] text-muted-foreground transition-colors aria-checked:text-foreground"
          >
            <m.icon aria-hidden />
            {m.label}
          </button>
        ))}
      </Thumb>
    </Section>
  );
}
