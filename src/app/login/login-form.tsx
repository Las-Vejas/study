"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/client-api";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError("Enter your email and password");
      return;
    }
    setPending(true);
    try {
      // The browser's time zone is saved on first sign-in so "this week" follows local time.
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      await api("/api/auth/login", { body: { email, password, timeZone } });
      const next = searchParams.get("next");
      // Only allow same-site relative redirects.
      router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
      setPending(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 space-y-2">
        <h1 className="display text-[clamp(2.75rem,2rem+2vw,3.75rem)]">Sign in</h1>
        <p className="text-base text-muted-foreground">Welcome back. Pick up where you left off.</p>
      </div>
        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="username"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              className="h-11 px-3.5 text-base md:text-base"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!error}
              className="h-11 px-3.5 text-base md:text-base"
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <Button type="submit" size="lg" className="mt-2" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
    </div>
  );
}
