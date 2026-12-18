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

function NavLink({
  item,
  pathname,
  onClick,
  tone = "sidebar",
}: {
  item: NavItem;
  pathname: string;
  onClick?: () => void;
  tone?: "sidebar" | "sheet";
}) {
  const Icon = item.icon;
  const active = isActive(pathname, item);
  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/nav flex items-center gap-3 rounded-lg px-3 py-2 text-[0.9375rem] font-medium leading-snug transition-[background-color,color,padding] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
        tone === "sidebar"
          ? "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        active &&
          (tone === "sidebar"
            ? "bg-sidebar-accent text-sidebar-foreground"
            : "bg-muted text-foreground"),
      )}
    >
      {tone === "sheet" && <Icon className="size-4" />}
      <span className="flex-1">{item.label}</span>
      {item.badge ? (
        <span
          className={cn(
            "min-w-6 rounded-full px-1.5 text-center font-sans text-xs leading-5 font-semibold tabular-nums",
            tone === "sidebar" ? "bg-sidebar-primary text-sidebar-primary-foreground" : "bg-primary text-primary-foreground",
          )}
        >
          {item.badge}
        </span>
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
      <aside data-sidebar className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <Link href="/" className="flex items-baseline gap-1.5 px-6 pt-7 pb-6 font-heading text-[1.75rem] leading-none font-bold tracking-[-0.05em]">
          Study<span className="size-2 translate-y-[-0.1em] self-end rounded-full bg-sidebar-primary" aria-hidden />
          <span className="sr-only">Tracker, today</span>
        </Link>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-2" aria-label="Main">
          {MAIN_NAV.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
          <NavLink item={inbox} pathname={pathname} />
          <div className="h-6" aria-hidden />
          {MORE_NAV.map((item) => (
            <NavLink key={item.href} item={item} pathname={pathname} />
          ))}
        </nav>
        <div className="grid min-w-0 grid-cols-1 gap-2 p-3">
          <MiniPlayer />
          <ProfileMenu variant="card" />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header data-sidebar className="sticky top-0 z-30 flex h-14 items-center justify-between bg-sidebar px-4 text-sidebar-foreground md:hidden">
        <Link href="/" className="flex items-baseline gap-1 font-heading text-[1.5rem] leading-none font-bold tracking-[-0.05em]">
          Study<span className="size-1.5 rounded-full bg-sidebar-primary" aria-hidden />
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/inbox" className="relative rounded-full p-2.5 text-sidebar-foreground focus-visible:outline-2" aria-label="Claude inbox">
            <InboxIcon className="size-5" />
            {features.inboxCount > 0 && (
              <span className="absolute top-0.5 right-0 min-w-4 rounded-full bg-sidebar-primary px-1 text-center text-xs leading-4 font-semibold text-sidebar-primary-foreground">
                {features.inboxCount}
              </span>
            )}
          </Link>
          <ProfileMenu variant="icon" />
        </div>
      </header>

      <OfflineBanner />

      <main data-page className={cn("mx-auto w-full max-w-6xl px-4 pt-7 sm:px-6 md:px-10 md:pt-12 md:pb-16", showMini ? "pb-44" : "pb-28")}>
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
        data-sidebar
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 bg-sidebar pb-[env(safe-area-inset-bottom)] text-sidebar-foreground md:hidden"
        aria-label="Main"
      >
        {MAIN_NAV.filter((n) => MOBILE_TABS.includes(n.href)).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(pathname, item) ? "page" : undefined}
            className={cn(
              "relative flex flex-col items-center gap-1 py-2.5 text-xs text-sidebar-muted transition-colors active:scale-95",
              isActive(pathname, item) && "text-sidebar-foreground after:absolute after:inset-x-7 after:top-0 after:h-[3px] after:rounded-b-full after:bg-sidebar-primary",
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
              className={cn(
                "relative flex flex-col items-center gap-1 py-2.5 text-xs text-sidebar-muted transition-colors active:scale-95",
                moreActive && "text-sidebar-foreground after:absolute after:inset-x-7 after:top-0 after:h-[3px] after:rounded-b-full after:bg-sidebar-primary",
              )}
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
                <NavLink key={item.href} item={item} pathname={pathname} tone="sheet" onClick={() => setMoreOpen(false)} />
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}
