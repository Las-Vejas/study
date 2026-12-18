"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BookTextIcon,
  ChevronsUpDownIcon,
  LightbulbIcon,
  LogOutIcon,
  MonitorIcon,
  MoonIcon,
  PlugIcon,
  SettingsIcon,
  ShieldIcon,
  PaletteIcon,
  SunIcon,
} from "lucide-react";
import { ACCENTS, isAccent } from "@/lib/accent";
import { useAccent } from "@/components/appearance/use-accent";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUser } from "@/components/user-context";

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

/**
 * Profile card for the bottom of the sidebar (variant "card") or a small avatar
 * button for the mobile top bar (variant "icon"). Both open the same menu.
 */
export function ProfileMenu({ variant }: { variant: "card" | "icon" }) {
  const user = useUser();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [accent, setAccent] = useAccent();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === "card" ? (
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl bg-sidebar-accent p-2.5 text-left text-sidebar-foreground transition-colors outline-none hover:bg-sidebar-foreground/10 focus-visible:ring-3 focus-visible:ring-ring data-[state=open]:bg-sidebar-foreground/10"
            aria-label="Open profile menu"
          >
            <Avatar name={user.name} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{user.name}</span>
              <span className="block truncate text-xs text-sidebar-muted">{user.email}</span>
            </span>
            <ChevronsUpDownIcon className="size-4 shrink-0 text-sidebar-muted" />
          </button>
        ) : (
          <button
            type="button"
            className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring pointer-coarse:p-1"
            aria-label="Open profile menu"
          >
            <Avatar name={user.name} />
          </button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-64"
        side={variant === "card" ? "top" : "bottom"}
        align={variant === "card" ? "start" : "end"}
      >
        <DropdownMenuLabel className="flex items-center gap-3 py-2 font-normal">
          <Avatar name={user.name} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-foreground">{user.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/progress?view=insights">
              <LightbulbIcon /> Insights
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings">
              <SettingsIcon /> Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings?tab=connections">
              <PlugIcon /> AI connections (MCP)
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/docs">
              <BookTextIcon /> Docs
            </Link>
          </DropdownMenuItem>
          {user.role === "SUPERADMIN" && (
            <DropdownMenuItem asChild>
              <Link href="/admin">
                <ShieldIcon /> Superadmin
              </Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <SunIcon className="dark:hidden" />
            <MoonIcon className="hidden dark:block" /> Theme
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={theme ?? "system"} onValueChange={setTheme}>
              <DropdownMenuRadioItem value="light">
                <SunIcon /> Light
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dark">
                <MoonIcon /> Dark
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="system">
                <MonitorIcon /> System
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <PaletteIcon /> Accent
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={accent} onValueChange={(v) => isAccent(v) && setAccent(v)}>
              {ACCENTS.map((a) => (
                <DropdownMenuRadioItem key={a.id} value={a.id}>
                  <span
                    aria-hidden
                    className="size-3.5 shrink-0 rounded-full bg-(--sw) dark:bg-(--sw-dark)"
                    style={{ "--sw": a.swatch, "--sw-dark": a.swatchDark } as React.CSSProperties}
                  />
                  {a.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings?tab=appearance">More appearance settings</Link>
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={logout}>
          <LogOutIcon /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
