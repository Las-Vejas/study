import type { Metadata } from "next";
import { ShieldCheckIcon } from "lucide-react";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { SCOPE_LABELS } from "@/lib/scopes";
import { requireUser } from "@/server/auth";
import { validateAuthorizeParams } from "@/server/oauth";

export const metadata: Metadata = { title: "Connect an app" };
export const dynamic = "force-dynamic";

/** OAuth consent screen. The proxy sends signed-out visitors to /login first. */
export default async function AuthorizePage({ searchParams }: PageProps<"/oauth/authorize">) {
  const user = await requireUser();
  const sp = await searchParams;
  const params = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const result = await validateAuthorizeParams(params);
  if (!result.ok && result.redirect) redirect(result.redirect);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/40 px-4">
      <Card className="w-full max-w-md">
        {result.ok ? (
          <form method="post" action="/api/oauth/approve">
            {Object.entries(params).map(([k, v]) => (v !== undefined ? <input key={k} type="hidden" name={k} value={v} /> : null))}
            <CardHeader>
              <ShieldCheckIcon className="mb-2 size-8 text-primary-text" />
              <CardTitle className="text-xl">Allow {result.request.clientName} to use Study Tracker?</CardTitle>
              <CardDescription>
                Signed in as {user.name} ({user.email}).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>It asks to:</p>
              <ul className="space-y-2">
                {result.request.scopes
                  .filter((s) => s !== "admin" || user.role === "SUPERADMIN")
                  .map((s) => (
                    <li key={s}>
                      <label className="flex items-start gap-2">
                        <input type="checkbox" name="scope_choice" value={s} defaultChecked className="mt-1" />
                        <span>
                          <span className="font-medium">{SCOPE_LABELS[s].title}</span>
                          <span className="block text-muted-foreground">{SCOPE_LABELS[s].description}</span>
                        </span>
                      </label>
                    </li>
                  ))}
              </ul>
              <p className="text-muted-foreground">
                It cannot see other users or change your password. You can disconnect it any time in Settings → AI
                connections.
              </p>
              <p className="text-xs break-all text-muted-foreground">Returns to: {result.request.redirectUri}</p>
            </CardContent>
            <CardFooter className="mt-4 flex justify-end gap-2">
              <Button type="submit" name="decision" value="deny" variant="outline">
                Cancel
              </Button>
              <Button type="submit" name="decision" value="approve">
                Allow
              </Button>
            </CardFooter>
          </form>
        ) : (
          <CardHeader>
            <CardTitle>Cannot connect this app</CardTitle>
            <CardDescription>{result.message}</CardDescription>
          </CardHeader>
        )}
      </Card>
    </div>
  );
}
