"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SheetShell } from "@las-vejas/field/sheet";
import {
  BarChart3Icon,
  BookOpenIcon,
  CalendarDaysIcon,
  ClipboardCheckIcon,
  FolderIcon,
  InboxIcon,
  ListChecksIcon,
  SettingsIcon,
  SparklesIcon,
  SunIcon,
  TagIcon,
  TimerIcon,
} from "lucide-react";
import { useCatalog } from "@/components/catalog-context";
import { OfflineBanner } from "@/components/offline-banner";
import { MiniPlayer } from "@/components/timer/mini-player";
import { useTimer } from "@/components/timer/timer-provider";
import { searchStudy, type SearchHit } from "@/server/search-actions";

export interface ShellFeatures {
  /** Claude inbox items that need something, shown as a dot. */
  inboxCount: number;
}

/** The inbox icon with a dot on it, while something is waiting there. */
function InboxWaitingIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <InboxIcon {...props}>
      <circle cx="20" cy="5" r="4" fill="currentColor" stroke="none" />
    </InboxIcon>
  );
}

const PAGES = [
  { href: "/", label: "Today", icon: SunIcon },
  { href: "/calendar", label: "Calendar", icon: CalendarDaysIcon },
  { href: "/quiz", label: "Quiz", icon: SparklesIcon },
  { href: "/timer", label: "Timer", icon: TimerIcon },
  { href: "/tests", label: "Tests", icon: ClipboardCheckIcon },
  { href: "/progress", label: "Progress", icon: BarChart3Icon, also: ["/questions", "/insights"] },
  { href: "/files", label: "Files", icon: FolderIcon },
];
const SETTINGS = { href: "/settings", label: "Settings", icon: SettingsIcon, also: ["/subjects", "/topics", "/data", "/admin", "/docs"] };

/** Pages that have no tab. In the sidebar, below the ones that do. */
const MORE = [
  { href: "/questions", label: "Question log", icon: ListChecksIcon },
  { href: "/subjects", label: "Subjects", icon: BookOpenIcon },
];

const HIT_ICONS = {
  page: SunIcon,
  subject: BookOpenIcon,
  topic: TagIcon,
  test: ClipboardCheckIcon,
  quiz: SparklesIcon,
  file: FolderIcon,
};

const WITH_TIMER_BUTTON = ["/", "/calendar", "/quiz", "/tests", "/progress", "/files", "/inbox", "/questions"];

export function AppShell({ children, features, sidebar }: { children: React.ReactNode; features: ShellFeatures; sidebar: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const catalog = useCatalog();
  const { view } = useTimer();
  const pages = [
    ...PAGES,
    { href: "/inbox", label: "Claude", icon: features.inboxCount > 0 ? InboxWaitingIcon : InboxIcon },
  ];

  async function find(query: string): Promise<SearchHit[]> {
    const q = query.toLowerCase();
    const has = (...words: (string | null | undefined)[]) => words.some((w) => w?.toLowerCase().includes(q));
    const here: SearchHit[] = [
      ...[...pages, ...MORE, SETTINGS]
        .filter((p) => p.label.toLowerCase().startsWith(q))
        .map((p) => ({ kind: "page" as const, title: p.label, href: p.href })),
      ...catalog
        .filter((s) => has(s.name, s.code))
        .map((s) => ({ kind: "subject" as const, title: s.name, note: s.code, detail: "Subject", href: `/progress?subject=${s.id}` })),
      ...catalog
        .flatMap((s) => s.topics.map((t) => ({ s, t })))
        .filter(({ t }) => has(t.name))
        .slice(0, 8)
        .map(({ s, t }) => ({ kind: "topic" as const, title: `${t.number}. ${t.name}`, note: s.name, detail: "Topic", href: `/topics/${t.id}` })),
    ];
    return [...here, ...(await searchStudy(query))];
  }

  return (
    <>
      <SheetShell<SearchHit>
        name="Study"
        pages={pages}
        settings={SETTINGS}
        // A running timer floats there instead.
        add={{ label: "Open the timer", on: view ? [] : WITH_TIMER_BUTTON, icon: TimerIcon }}
        search={{
          place: "Study",
          find,
          show: (hit) => {
            const Icon = HIT_ICONS[hit.kind];
            return { key: `${hit.kind}${hit.href}`, title: hit.title, note: hit.note, detail: hit.detail, icon: <Icon aria-hidden className="text-field-muted" /> };
          },
          open: (hit) => router.push(hit.href),
        }}
        sidebarMore={
          <div className="mt-3 grid gap-0.5 border-t border-field-line pt-3">
            {MORE.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname.startsWith(href) ? "page" : undefined}
                className="flex h-10 items-center gap-2 rounded-[11px] px-[11px] font-[550] text-field-muted hover:bg-field-sunk aria-[current=page]:text-field-ink"
              >
                <Icon aria-hidden />
                {label}
              </Link>
            ))}
          </div>
        }
        sidebar={sidebar}
      >
        {children}
      </SheetShell>
      <MiniPlayer />
      <OfflineBanner />
    </>
  );
}
