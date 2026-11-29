"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MonitorSmartphoneIcon } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useUser } from "@/components/user-context";
import { api, ClientApiError } from "@/lib/client-api";
import { formatDateTime } from "@/lib/timezone";
import { changePasswordSchema } from "@/lib/validation";

type PasswordValues = z.input<typeof changePasswordSchema>;

export interface SessionItem {
  id: string;
  userAgent: string | null;
  ip: string | null;
  createdAt: string;
  lastSeenAt: string;
  current: boolean;
}

/** Short device description from a user agent string. */
function describeAgent(ua: string | null): string {
  if (!ua) return "Unknown device";
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} on ${os}` : browser;
}

export function SecurityPanel({ sessions }: { sessions: SessionItem[] }) {
  const router = useRouter();
  const { timeZone } = useUser();
  const form = useForm<PasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function onSubmit(values: PasswordValues) {
    try {
      await api("/api/me/password", { body: values });
      toast.success("Password changed. Other devices were signed out.");
      form.reset();
      router.refresh();
    } catch (err) {
      if (err instanceof ClientApiError && err.fields) {
        for (const [f, message] of Object.entries(err.fields)) form.setError(f as keyof PasswordValues, { message });
      }
      toast.error(err instanceof Error ? err.message : "Could not change the password");
    }
  }

  async function revoke(id: string) {
    await api(`/api/me/sessions/${id}`, { method: "DELETE" });
    toast.success("Signed out that device");
    router.refresh();
  }

  async function revokeOthers() {
    const res = await api<{ revoked: number }>("/api/me/sessions/revoke-others", { body: {} });
    toast.success(`Signed out ${res.revoked} other session(s)`);
    router.refresh();
  }

  return (
    <div className="grid gap-6">
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <CardHeader>
              <CardTitle>Password</CardTitle>
              <CardDescription>Changing it signs you out on every other device.</CardDescription>
            </CardHeader>
            <CardContent className="mt-4 grid gap-4 sm:grid-cols-3">
              {(
                [
                  ["currentPassword", "Current password", "current-password"],
                  ["newPassword", "New password", "new-password"],
                  ["confirmPassword", "Confirm new password", "new-password"],
                ] as const
              ).map(([name, label, autoComplete]) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <Input type="password" autoComplete={autoComplete} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </CardContent>
            <CardFooter className="mt-4 justify-end">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                Change password
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Signed-in devices</CardTitle>
          <CardDescription>Sessions last 30 days. Sign out any you do not recognise.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="band-list">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <MonitorSmartphoneIcon className="size-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    {describeAgent(s.userAgent)}
                    {s.current && <Badge variant="secondary">This device</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Last active {formatDateTime(s.lastSeenAt, timeZone)}
                    {s.ip ? ` · ${s.ip}` : ""}
                  </p>
                </div>
                {!s.current && (
                  <Button variant="outline" size="sm" onClick={() => revoke(s.id)}>
                    Sign out
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
        {sessions.length > 1 && (
          <CardFooter className="justify-end">
            <Button variant="outline" onClick={revokeOthers}>
              Sign out all other devices
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
