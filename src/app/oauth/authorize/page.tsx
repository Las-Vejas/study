import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FrontScreen } from "@/components/front-screen";
import { Button } from "@/components/ui/button";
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

  if (!result.ok) return <FrontScreen narrow title="Cannot connect this app" detail={result.message} />;
  return (
    <FrontScreen
      narrow
      title={`Allow ${result.request.clientName} to use Study Tracker?`}
      detail={`Signed in as ${user.name} (${user.email}).`}
    >
      <form method="post" action="/api/oauth/approve">
        {Object.entries(params).map(([k, v]) => (v !== undefined ? <input key={k} type="hidden" name={k} value={v} /> : null))}
        <div className="grid gap-4">
          <p>It asks to:</p>
          <ul className="space-y-2">
            {result.request.scopes
              .filter((s) => s !== "admin" || user.role === "SUPERADMIN")
              .map((s) => (
                <li key={s}>
                  <label className="flex items-start gap-3">
                    <input type="checkbox" name="scope_choice" value={s} defaultChecked className="mt-0.5 size-[18px] flex-none accent-(--primary)" />
                    <span>
                      <span className="font-[550]">{SCOPE_LABELS[s].title}</span>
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
        </div>
        <div className="mt-7 grid grid-cols-2 gap-2">
          <Button type="submit" name="decision" value="deny" variant="outline" size="lg">
            Cancel
          </Button>
          <Button type="submit" name="decision" value="approve" size="lg">
            Allow
          </Button>
        </div>
      </form>
    </FrontScreen>
  );
}
