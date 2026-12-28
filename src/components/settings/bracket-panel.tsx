"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/components/user-context";
import { api } from "@/lib/client-api";
import { formatDateTime } from "@/lib/timezone";
import type { BracketStatus, BracketSyncResult } from "@/server/services/bracket";

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Connecting a Bracket account, whose scored past-paper questions are copied into the question log. */
export function BracketPanel({ initial: status }: { initial: BracketStatus }) {
  const router = useRouter();
  const { timeZone } = useUser();
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState<"connect" | "sync" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  async function connect(e: React.FormEvent) {
    e.preventDefault();
    setBusy("connect");
    setProblem(null);
    try {
      const s = await api<BracketStatus>("/api/settings/bracket", { method: "PUT", body: { key } });
      setKey("");
      if (!s.error) toast.success(`Connected. ${count(s.questions, "question")} from Bracket in your log.`);
      router.refresh();
    } catch (err) {
      const e = err as Error & { fields?: Record<string, string> };
      setProblem(e.fields?.key ?? e.message ?? "Could not connect");
    } finally {
      setBusy(null);
    }
  }

  async function sync() {
    setBusy("sync");
    try {
      const r = await api<BracketSyncResult>("/api/bracket/sync", { method: "POST" });
      const parts = [r.added && `${r.added} new`, r.updated && `${r.updated} changed`, r.removed && `${r.removed} removed`].filter(Boolean);
      toast.success(r.busy ? "Already copying. Look again in a moment." : parts.length ? `Copied from Bracket: ${parts.join(", ")}` : "Nothing new in Bracket");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not copy from Bracket");
    } finally {
      setBusy(null);
      router.refresh();
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{status.connected ? `Connected as ${status.username}` : "Connect your account"}</CardTitle>
        <CardDescription>
          Questions you score in Bracket are copied into your question log, with the topic, the type of mistake and your note. Nothing is changed in Bracket.{" "}
          <Link href="/docs/bracket" className="text-primary-text underline-offset-4 hover:underline">
            How it works
          </Link>
          .
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5 text-sm">
        {status.connected ? (
          <>
            <div className="grid gap-1.5">
              <p>
                {count(status.questions, "question")} from Bracket in your log.{" "}
                {status.syncedAt ? `Last copied ${formatDateTime(status.syncedAt, timeZone)}.` : "Not copied yet."}
              </p>
              {status.error && (
                <p role="alert" className="text-destructive">
                  The last try failed: {status.error}
                </p>
              )}
              {status.missing.length > 0 && (
                <p>
                  Not copied, because you have no subject with this code: {status.missing.join(", ")}. Add the code on{" "}
                  <Link href="/subjects" className="text-primary-text underline-offset-4 hover:underline">
                    Subjects
                  </Link>
                  , then copy again.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={sync} disabled={!!busy}>
                {busy === "sync" ? "Copying…" : "Copy now"}
              </Button>
              <Button variant="outline" asChild>
                <Link href="/questions?lost=1">See lost marks</Link>
              </Button>
              <Button variant="ghost" onClick={() => setLeaving(true)} disabled={!!busy}>
                Disconnect
              </Button>
            </div>
          </>
        ) : (
          <form onSubmit={connect} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="bracket-key">API key</Label>
              <Input
                id="bracket-key"
                type="password"
                autoComplete="off"
                spellCheck={false}
                placeholder="bracket_…"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                aria-invalid={!!problem}
                aria-describedby="bracket-hint"
              />
              {problem && (
                <p role="alert" className="text-destructive">
                  {problem}
                </p>
              )}
              <p id="bracket-hint" className="text-muted-foreground">
                Make one in Bracket under{" "}
                <a href={`${status.site}/api-access`} target="_blank" rel="noreferrer" className="text-primary-text underline-offset-4 hover:underline">
                  Profile, API access
                </a>
                . It can only read, and is stored encrypted.
              </p>
            </div>
            <div>
              <Button type="submit" disabled={!key.trim() || !!busy}>
                {busy === "connect" ? "Connecting…" : "Connect"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="Disconnect Bracket?"
        description="The key is deleted here and nothing new is copied. Questions already copied stay in your log. Delete the key in Bracket too if you don't need it."
        confirmLabel="Disconnect"
        onConfirm={async () => {
          try {
            await api("/api/settings/bracket", { method: "DELETE" });
            toast.success("Disconnected");
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Could not disconnect");
          }
          setLeaving(false);
          router.refresh();
        }}
      />
    </Card>
  );
}
