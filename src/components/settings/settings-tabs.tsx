"use client";

import { usePathname, useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TABS = ["profile", "security", "connections"] as const;

/** Tabs that keep the open tab in the URL (?tab=), so the profile menu can link to one. */
export function SettingsTabs({
  initialTab,
  profile,
  security,
  connections,
}: {
  initialTab: string;
  profile: React.ReactNode;
  security: React.ReactNode;
  connections: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const value = (TABS as readonly string[]).includes(initialTab) ? initialTab : "profile";
  return (
    <Tabs
      key={value}
      defaultValue={value}
      onValueChange={(v) => router.replace(v === "profile" ? pathname : `${pathname}?tab=${v}`, { scroll: false })}
    >
      <TabsList className="mb-4">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="connections">AI connections</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">{profile}</TabsContent>
      <TabsContent value="security">{security}</TabsContent>
      <TabsContent value="connections">{connections}</TabsContent>
    </Tabs>
  );
}
