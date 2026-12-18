import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Brand panel: the timer ring from the app icon, large. On a phone it shrinks to a bar. */}
      <aside data-sidebar className="relative flex items-center justify-between overflow-hidden bg-sidebar px-6 py-5 text-sidebar-foreground md:flex-col md:items-start md:justify-between md:p-12">
        <p className="flex items-baseline gap-1.5 text-[1.75rem] leading-none font-bold tracking-[-0.05em] md:text-[2.25rem]">
          Study<span className="size-2 rounded-full bg-sidebar-primary" aria-hidden />
        </p>
        <svg
          viewBox="0 0 64 64"
          aria-hidden
          className="pointer-events-none absolute top-[8%] -right-[30%] hidden w-[85%] max-w-[520px] md:block motion-safe:animate-[spin_120s_linear_infinite]"
        >
          <circle cx="32" cy="32" r="17" fill="none" stroke="currentColor" strokeOpacity="0.09" strokeWidth="8" />
          <path d="M32 15 A17 17 0 0 1 49 32" fill="none" stroke="var(--sidebar-primary)" strokeWidth="8" />
        </svg>
        <p className="relative hidden max-w-[15ch] text-[clamp(1.75rem,1.2rem+1.4vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.035em] md:block">
          Time, tests and marking in one place.
        </p>
      </aside>
      <main className="flex items-center justify-center bg-background px-6 py-12 md:px-12">
        <Suspense>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
