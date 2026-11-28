"use client";

import { usePathname, useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** Tabs that keep the open tab in the URL (?tab=), so the profile menu can link to one. */
export function SettingsTabs({ initialTab, tabs }: { initialTab: string; tabs: { key: string; label: string; content: React.ReactNode }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const value = tabs.some((t) => t.key === initialTab) ? initialTab : tabs[0].key;
  return (
    <Tabs
      key={value}
      defaultValue={value}
      onValueChange={(v) => router.replace(v === tabs[0].key ? pathname : `${pathname}?tab=${v}`, { scroll: false })}
    >
      <div className="mb-4 overflow-x-auto">
        <TabsList>
          {tabs.map((t) => (
            <TabsTrigger key={t.key} value={t.key}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map((t) => (
        <TabsContent key={t.key} value={t.key}>
          {t.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
