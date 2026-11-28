"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3Icon,
  BookOpenIcon,
  CalendarDaysIcon,
  ClipboardCheckIcon,
  DatabaseIcon,
  FolderIcon,
  InboxIcon,
  ListChecksIcon,
  MenuIcon,
  SparklesIcon,
  SunIcon,
  TimerIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { OfflineBanner } from "@/components/offline-banner";
import { ProfileMenu } from "@/components/profile-menu";
import { MiniPlayer } from "@/components/timer/mini-player";
import { useTimer } from "@/components/timer/timer-provider";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

type NavItem = { href: string; label: string; icon: typeof SunIcon; also?: string[]; badge?: number };

export interface ShellFeatures {
  /** Pending Claude inbox items, shown as a badge. */
  inboxCount: number;
}

export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Today", icon: SunIcon },
  { href: "/timer", label: "Timer", icon: TimerIcon },
  { href: "/calendar", label: "Calendar", icon: CalendarDaysIcon },
  { href: "/tests", label: "Tests", icon: ClipboardCheckIcon },
  { href: "/quiz", label: "Quiz", icon: SparklesIcon },
  { href: "/progress", label: "Progress", icon: BarChart3Icon },
  { href: "/files", label: "Files", icon: FolderIcon },
];

export const MORE_NAV: NavItem[] = [
  { href: "/questions", label: "Question log", icon: ListChecksIcon },
  { href: "/subjects", label: "Subjects & topics", icon: BookOpenIcon, also: ["/topics"] },
  { href: "/data", label: "Data", icon: DatabaseIcon },
];

const MOBILE_TABS = ["/", "/timer", "/calendar", "/quiz"];

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  return [item.href, ...(item.also ?? [])].some((h) => pathname === h || pathname.startsWith(`${h}/`));
}

function NavLink({ item, pathname, onClick }: { item: NavItem; pathname: string; onClick?: () => void }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        isActive(pathname, item) && "bg-primary/10 font-medium text-primary hover:bg-primary/10 hover:text-primary",
      )}
    >
      <Icon className="size-4" />
      <span className="flex-1">{item.label}</span>
      {item.badge ? (
        <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">{item.badge}</span>
      ) : null}
    </Link>
  );
}

export function AppShell({ children, features }: { children: React.ReactNode; features: ShellFeatures }) {
  const pathname = usePathname();
  const { view } = useTimer();
  const [moreOpen, setMoreOpen] = useState(false);
  const inbox: NavItem = { href: "/inbox", label: "Claude inbox", icon: InboxIcon, badge: features.inboxCount };
  const mobileMore = [...MAIN_NAV.filter((n) => !MOBILE_TABS.includes(n.href)), inbox, ...MORE_NAV];
  const moreActive = mobileMore.some((n) => isActive(pathname, n));
  const showMini = !!view && pathname !== "/timer";

  return (
    <div className="min-h-dvh md:pl-60">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r bg-sidebar md:flex">
        <div className="flex h-14 items-center gap-2 px-5 font-semibold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" className="size-6" />
          Study Tracker
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-2" aria-label="Main">
          {MAIN_NAV.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
          <NavLink item={inbox} pathname={pathname} />
          <p className="mt-4 mb-1 px-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">More</p>
          {MORE_NAV.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </nav>
        <div className="grid gap-2 p-3">
          <MiniPlayer />
          <ProfileMenu variant="card" />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur md:hidden">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" className="size-6" />
          Study Tracker
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/inbox" className="relative rounded-full p-1.5 text-muted-foreground" aria-label="Claude inbox">
            <InboxIcon className="size-5" />
            {features.inboxCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                {features.inboxCount}
              </span>
            )}
          </Link>
          <ProfileMenu variant="icon" />
        </div>
      </header>

      <OfflineBanner />

      <main className={cn("mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 md:px-8 md:pt-8 md:pb-12", showMini ? "pb-44" : "pb-28")}>
        {children}
      </main>

      {/* Mobile mini-player sits above the bottom navigation */}
      {showMini && (
        <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 px-3 pb-2 md:hidden">
          <MiniPlayer />
        </div>
      )}

      {/* Mobile bottom navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
        aria-label="Main"
      >
        {MAIN_NAV.filter((n) => MOBILE_TABS.includes(n.href)).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 py-2 text-[11px] text-muted-foreground",
              isActive(pathname, item) && "font-medium text-primary",
            )}
          >
            <item.icon className="size-5" />
            {item.label}
          </Link>
        ))}
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className={cn("flex flex-col items-center gap-1 py-2 text-[11px] text-muted-foreground", moreActive && "font-medium text-primary")}
            >
              <MenuIcon className="size-5" />
              More
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[80dvh] rounded-t-2xl pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <SheetHeader>
              <SheetTitle>More</SheetTitle>
            </SheetHeader>
            <nav className="grid gap-0.5 px-2" aria-label="More">
              {mobileMore.map((item) => (
                <NavLink key={item.href} item={item} pathname={pathname} onClick={() => setMoreOpen(false)} />
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}
