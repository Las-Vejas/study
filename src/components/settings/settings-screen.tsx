"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpenIcon,
  BookTextIcon,
  ClockIcon,
  DatabaseIcon,
  FileCheckIcon,
  LayersIcon,
  LogOutIcon,
  PaletteIcon,
  PlugIcon,
  ShieldIcon,
  LockIcon,
  UserIcon,
} from "lucide-react";
import { Screen } from "@/components/screen";
import { Thumb } from "@/components/thumb";
import { useUser } from "@/components/user-context";

const ITEM =
  "flex h-11 flex-none items-center gap-2.5 rounded-xl px-3 font-[550] whitespace-nowrap text-field-ink hover:bg-field-sunk/60 aria-[current=page]:hover:bg-transparent md:h-10 [&_svg]:text-field-muted aria-[current=page]:[&_svg]:text-field-accent-text";

export type SettingsSection = "profile" | "study" | "appearance" | "security" | "connections" | "bracket" | "recall" | "subjects" | "data" | "admin";

/** Every settings page: its name on the colour, and the sections as a menu beside the content (above it on phones). */
export function SettingsScreen({
  section,
  ...screen
}: { section: SettingsSection } & Omit<React.ComponentProps<typeof Screen>, "aside" | "graph">) {
  const user = useUser();
  const router = useRouter();
  const row = useRef<HTMLDivElement>(null);
  // On phones the menu is one row: keep the open section in view.
  useEffect(() => {
    const menu = row.current?.querySelector("nav");
    const open = menu?.querySelector<HTMLElement>("[aria-current=page]");
    if (menu && open) menu.scrollLeft = open.offsetLeft - (menu.clientWidth - open.offsetWidth) / 2;
  }, [section]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  const groups: { label: string; items: { key?: SettingsSection; href: string; label: string; icon: typeof UserIcon }[] }[] = [
    {
      label: "You",
      items: [
        { key: "profile", href: "/settings", label: "Profile", icon: UserIcon },
        { key: "appearance", href: "/settings?tab=appearance", label: "Appearance", icon: PaletteIcon },
        { key: "security", href: "/settings?tab=security", label: "Security", icon: LockIcon },
      ],
    },
    {
      label: "Studying",
      items: [
        { key: "study", href: "/settings?tab=study", label: "Timer and goals", icon: ClockIcon },
        { key: "subjects", href: "/subjects", label: "Subjects", icon: BookOpenIcon },
        { key: "bracket", href: "/settings?tab=bracket", label: "Bracket", icon: FileCheckIcon },
        { key: "recall", href: "/settings?tab=recall", label: "Recall", icon: LayersIcon },
        { key: "data", href: "/data", label: "Data", icon: DatabaseIcon },
      ],
    },
    {
      label: "App",
      items: [
        { key: "connections", href: "/settings?tab=connections", label: "AI connections", icon: PlugIcon },
        ...(user.role === "SUPERADMIN" ? [{ key: "admin" as const, href: "/admin", label: "Superadmin", icon: ShieldIcon }] : []),
        { href: "/docs", label: "Docs", icon: BookTextIcon },
      ],
    },
  ];

  return (
    <Screen {...screen}>
      <div ref={row} className="grid gap-7 md:grid-cols-[200px_minmax(0,1fr)] md:gap-12">
        <Thumb
          current="[aria-current=page]"
          aria-label="Settings"
          className="no-scrollbar -mx-[22px] flex gap-1 overflow-x-auto px-[22px] [--thumb-shadow:none] [--thumb:var(--field-sunk)] md:sticky md:top-5 md:mx-0 md:grid md:self-start md:px-0"
        >
          {groups.map((g) => (
            <div key={g.label} className="contents md:grid md:gap-0.5 md:not-first:mt-3 md:not-first:border-t md:not-first:border-field-line md:not-first:pt-4">
              <h2 className="px-3 pb-1.5 text-[13px] font-normal tracking-normal text-field-muted max-md:hidden">{g.label}</h2>
              {g.items.map((i) => (
                <Link key={i.href} href={i.href} transitionTypes={["day"]} aria-current={i.key === section ? "page" : undefined} className={ITEM}>
                  <i.icon aria-hidden />
                  {i.label}
                </Link>
              ))}
              {g.label === "App" && (
                <button type="button" onClick={logout} className={ITEM}>
                  <LogOutIcon aria-hidden />
                  Sign out
                </button>
              )}
            </div>
          ))}
        </Thumb>
        <div className="min-w-0">{screen.children}</div>
      </div>
    </Screen>
  );
}
