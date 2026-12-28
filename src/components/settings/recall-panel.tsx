"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCatalog } from "@/components/catalog-context";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUser } from "@/components/user-context";
import { api } from "@/lib/client-api";
import { formatDateTime } from "@/lib/timezone";
import type { RecallStatus, RecallSyncResult } from "@/server/services/recall";

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const NONE = "none";

/** Connecting a Recall account, whose flashcard time is logged as study sessions. */
export function RecallPanel({ initial: status }: { initial: RecallStatus }) {
  const router = useRouter();
  const { timeZone } = useUser();
  const subjects = useCatalog();
  const [key, setKey] = useState("");
  const [past, setPast] = useState(false);
  const [busy, setBusy] = useState<"connect" | "sync" | "folder" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  async function connect(e: React.FormEvent) {
    e.preventDefault();
    setBusy("connect");
    setProblem(null);
    try {
      const s = await api<RecallStatus>("/api/settings/recall", { method: "PUT", body: { key, past } });
      setKey("");
      if (!s.error) toast.success("Connected. Your flashcard time is logged from now on.");
      router.refresh();
    } catch (err) {
      const e = err as Error & { fields?: Record<string, string> };
      setProblem(e.fields?.key ?? e.message ?? "Could not connect");
    } finally {
      setBusy(null);
    }
  }

  async function change(what: "sync" | "folder", action: () => Promise<string>) {
    setBusy(what);
    try {
      toast.success(await action());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not read from Recall");
    } finally {
      setBusy(null);
      router.refresh();
    }
  }

  const sync = () =>
    change("sync", async () => {
      const r = await api<RecallSyncResult>("/api/recall/sync", { method: "POST" });
      return r.busy ? "Already logging. Look again in a moment." : r.added ? `Logged ${count(r.added, "session")} from Recall` : "Nothing new in Recall";
    });

  const choose = (folder: string, value: string) =>
    change("folder", async () => {
      await api("/api/settings/recall", { method: "PATCH", body: { folders: { [folder]: value === NONE ? null : value } } });
      return "Saved";
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{status.connected ? `Connected as ${status.username}` : "Connect your account"}</CardTitle>
        <CardDescription>
          Time you spend on flashcards in Recall is logged as study sessions. Nothing is changed in Recall.{" "}
          <Link href="/docs/recall" className="text-primary-text underline-offset-4 hover:underline">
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
                {count(status.sessions, "session")} from Recall in your log. {status.syncedAt ? `Last read ${formatDateTime(status.syncedAt, timeZone)}.` : "Not read yet."}
              </p>
              {status.error && (
                <p role="alert" className="text-destructive">
                  The last try failed: {status.error}
                </p>
              )}
            </div>
            {status.folders.length > 0 && (
              <div className="grid gap-3">
                <h3 className="font-[550]">Log time under</h3>
                {status.folders.map((f) => (
                  <div key={f.key} className="grid items-center gap-1.5 sm:grid-cols-[minmax(0,1fr)_220px] sm:gap-4">
                    <Label htmlFor={`recall-${f.key}`} className="min-w-0 font-normal">
                      <span className="truncate">{f.name}</span>
                      {f.key.startsWith("f") && <span className="shrink-0 text-muted-foreground">{count(f.decks, "deck")}</span>}
                    </Label>
                    <Select value={f.waiting ? "" : (f.subjectId ?? NONE)} onValueChange={(v) => choose(f.key, v)} disabled={!!busy}>
                      <SelectTrigger id={`recall-${f.key}`} className="w-full">
                        <SelectValue placeholder="Choose a subject" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NONE}>Don&apos;t log</SelectItem>
                        {subjects.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={sync} disabled={!!busy}>
                {busy === "sync" ? "Logging…" : "Log now"}
              </Button>
              <Button variant="ghost" onClick={() => setLeaving(true)} disabled={!!busy}>
                Disconnect
              </Button>
            </div>
          </>
        ) : (
          <form onSubmit={connect} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="recall-key">API token</Label>
              <Input
                id="recall-key"
                type="password"
                autoComplete="off"
                spellCheck={false}
                placeholder="rk_…"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                aria-invalid={!!problem}
                aria-describedby="recall-hint"
              />
              {problem && (
                <p role="alert" className="text-destructive">
                  {problem}
                </p>
              )}
              <p id="recall-hint" className="text-muted-foreground">
                Make one in{" "}
                <a href={status.site} target="_blank" rel="noreferrer" className="text-primary-text underline-offset-4 hover:underline">
                  Recall
                </a>{" "}
                under Account settings, API tokens. It is stored encrypted and only used to read your study time.
              </p>
            </div>
            <Label className="font-normal">
              <Checkbox checked={past} onCheckedChange={(v) => setPast(v === true)} />
              Also log the last 30 days
            </Label>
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
        title="Disconnect Recall?"
        description="The token is deleted here and no more time is logged. Sessions already logged stay. Revoke the token in Recall too if you don't need it."
        confirmLabel="Disconnect"
        onConfirm={async () => {
          try {
            await api("/api/settings/recall", { method: "DELETE" });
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
