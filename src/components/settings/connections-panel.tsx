"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckIcon, CopyIcon, KeyRoundIcon, PlugIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUser } from "@/components/user-context";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/client-api";
import { DEFAULT_SCOPES, SCOPE_LABELS, SCOPES, type Scope } from "@/lib/scopes";
import { formatDate, formatDateTime } from "@/lib/timezone";

export interface TokenItem {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  scopes: string[];
}

export interface ConnectionItem {
  clientId: string;
  name: string;
  connectedAt: string;
  lastUsedAt: string | null;
  scopes: string[];
}

function ScopeBadges({ scopes }: { scopes: string[] }) {
  return (
    <span className="mt-1 flex flex-wrap gap-1">
      {scopes.map((s) => (
        <Badge key={s} variant="outline" className="text-[10px]">
          {SCOPE_LABELS[s as Scope]?.title ?? s}
        </Badge>
      ))}
    </span>
  );
}

function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex gap-2">
      <Input readOnly value={value} aria-label={label} className="font-mono text-xs" onFocus={(e) => e.target.select()} />
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={`Copy ${label}`}
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
    </div>
  );
}

export function ConnectionsPanel({
  mcpUrl,
  tokens,
  connections,
}: {
  mcpUrl: string;
  tokens: TokenItem[];
  connections: ConnectionItem[];
}) {
  const router = useRouter();
  const { timeZone } = useUser();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("Claude Code");
  const [expiry, setExpiry] = useState("90");
  const user = useUser();
  const [scopes, setScopes] = useState<string[]>([...DEFAULT_SCOPES]);
  const [created, setCreated] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<TokenItem | null>(null);
  const [disconnecting, setDisconnecting] = useState<ConnectionItem | null>(null);

  async function createToken(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await api<{ token: string }>("/api/me/tokens", {
        body: { name, expiresInDays: expiry === "never" ? null : Number(expiry), scopes },
      });
      setCreated(res.token);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create the token");
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PlugIcon className="size-4" /> MCP server
          </CardTitle>
          <CardDescription>
            Let AI assistants such as Claude read your stats and log questions for you.{" "}
            <Link href="/docs/mcp" className="text-primary underline-offset-4 hover:underline">
              Read the MCP docs
            </Link>
            .
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 text-sm">
          <div className="grid gap-2">
            <Label>Server URL</Label>
            <CopyField value={mcpUrl} label="MCP server URL" />
          </div>
          <div className="grid gap-1.5">
            <p className="font-medium">claude.ai and Claude Desktop</p>
            <p className="text-muted-foreground">
              Settings → Connectors → Add custom connector, paste the URL above, then sign in and click Allow. No token
              needed.
            </p>
          </div>
          <div className="grid gap-1.5">
            <p className="font-medium">Claude Code and other CLI clients</p>
            <p className="text-muted-foreground">Create a personal access token below, then run:</p>
            <CopyField
              label="Claude Code command"
              value={`claude mcp add --transport http study-tracker ${mcpUrl} --header "Authorization: Bearer <token>"`}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <KeyRoundIcon className="size-4" /> Personal access tokens
            </CardTitle>
            <CardDescription>Each token works like your password for the MCP server. Keep them secret.</CardDescription>
          </div>
          <Button
            onClick={() => {
              setCreated(null);
              setCreateOpen(true);
            }}
          >
            <PlusIcon /> New token
          </Button>
        </CardHeader>
        <CardContent>
          {tokens.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tokens yet.</p>
          ) : (
            <ul className="divide-y">
              {tokens.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-mono">{t.prefix}…</span> · created {formatDate(t.createdAt, timeZone)} ·{" "}
                      {t.lastUsedAt ? `last used ${formatDateTime(t.lastUsedAt, timeZone)}` : "never used"} ·{" "}
                      {t.expiresAt ? `expires ${formatDate(t.expiresAt, timeZone)}` : "never expires"}
                    </p>
                    <ScopeBadges scopes={t.scopes} />
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setRevoking(t)}>
                    Revoke
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Connected apps</CardTitle>
          <CardDescription>Apps you allowed through the sign-in screen (OAuth), such as claude.ai.</CardDescription>
        </CardHeader>
        <CardContent>
          {connections.length === 0 ? (
            <p className="text-sm text-muted-foreground">No apps connected.</p>
          ) : (
            <ul className="divide-y">
              {connections.map((c) => (
                <li key={c.clientId} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Connected {formatDate(c.connectedAt, timeZone)} ·{" "}
                      {c.lastUsedAt ? `last used ${formatDateTime(c.lastUsedAt, timeZone)}` : "not used yet"}
                    </p>
                    <ScopeBadges scopes={c.scopes} />
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setDisconnecting(c)}>
                    Disconnect
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          {created ? (
            <>
              <DialogHeader>
                <DialogTitle>Copy your token now</DialogTitle>
                <DialogDescription>You will not be able to see it again.</DialogDescription>
              </DialogHeader>
              <CopyField value={created} label="new token" />
              <DialogFooter>
                <Button onClick={() => setCreateOpen(false)}>Done</Button>
              </DialogFooter>
            </>
          ) : (
            <form onSubmit={createToken} className="grid gap-4">
              <DialogHeader>
                <DialogTitle>New personal access token</DialogTitle>
                <DialogDescription>Name it after where you will use it.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-2">
                <Label htmlFor="token-name">Name</Label>
                <Input id="token-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Expires</Label>
                <Select value={expiry} onValueChange={setExpiry}>
                  <SelectTrigger className="w-full" aria-label="Expiry">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">In 30 days</SelectItem>
                    <SelectItem value="90">In 90 days</SelectItem>
                    <SelectItem value="365">In a year</SelectItem>
                    <SelectItem value="never">Never</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm font-medium">Permissions</legend>
                {SCOPES.filter((s) => s !== "admin" || user.role === "SUPERADMIN").map((s) => (
                  <label key={s} className="flex items-start gap-2 text-sm">
                    <Checkbox
                      className="mt-0.5"
                      checked={scopes.includes(s)}
                      onCheckedChange={(c) => setScopes((x) => (c === true ? [...x, s] : x.filter((y) => y !== s)))}
                    />
                    <span>
                      <span className="font-medium">{SCOPE_LABELS[s].title}</span>
                      <span className="block text-xs text-muted-foreground">{SCOPE_LABELS[s].description}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!name.trim() || scopes.length === 0}>
                  Create token
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!revoking}
        onOpenChange={(o) => !o && setRevoking(null)}
        title={`Revoke ${revoking?.name}?`}
        description="Anything using this token will stop working straight away."
        confirmLabel="Revoke token"
        onConfirm={async () => {
          if (!revoking) return;
          await api(`/api/me/tokens/${revoking.id}`, { method: "DELETE" });
          setRevoking(null);
          toast.success("Token revoked");
          router.refresh();
        }}
      />
      <ConfirmDialog
        open={!!disconnecting}
        onOpenChange={(o) => !o && setDisconnecting(null)}
        title={`Disconnect ${disconnecting?.name}?`}
        description="The app loses access straight away. You can connect it again later."
        confirmLabel="Disconnect"
        onConfirm={async () => {
          if (!disconnecting) return;
          await api(`/api/me/connections/${disconnecting.clientId}`, { method: "DELETE" });
          setDisconnecting(null);
          toast.success("Disconnected");
          router.refresh();
        }}
      />
    </div>
  );
}
