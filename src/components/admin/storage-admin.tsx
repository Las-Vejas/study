"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/client-api";
import { formatBytes } from "@/lib/upload-client";

export interface StorageOverview {
  limits: { maxFileBytes: number; defaultQuotaBytes: number };
  totalBytes: number;
  totalFiles: number;
  users: { userId: string; name: string; email: string; usedBytes: number; files: number; quotaBytes: number; customQuota: boolean }[];
  health: { configured: boolean; ok: boolean; latencyMs: number | null; message?: string };
}

const MB = 1024 * 1024;

export function StorageAdmin({ data }: { data: StorageOverview }) {
  const router = useRouter();
  const [maxFile, setMaxFile] = useState(String(Math.round(data.limits.maxFileBytes / MB)));
  const [quota, setQuota] = useState(String(Math.round(data.limits.defaultQuotaBytes / MB)));
  const [userQuota, setUserQuota] = useState<Record<string, string>>({});

  async function saveLimits() {
    try {
      await api("/api/admin/storage", { method: "PATCH", body: { maxFileMb: Number(maxFile), defaultQuotaMb: Number(quota) } });
      toast.success("Limits saved");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    }
  }
  async function saveUser(userId: string, value: string | null) {
    try {
      await api(`/api/admin/users/${userId}/quota`, { method: "PUT", body: { quotaMb: value === null || value === "" ? null : Number(value) } });
      toast.success("Quota saved");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    }
  }

  const h = data.health;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Storage</CardTitle>
        <CardDescription>
          {formatBytes(data.totalBytes)} in {data.totalFiles} file{data.totalFiles === 1 ? "" : "s"} ·{" "}
          {!h.configured ? (
            <Badge variant="outline">Not configured</Badge>
          ) : h.ok ? (
            <Badge variant="secondary">Bucket OK · {h.latencyMs} ms</Badge>
          ) : (
            <Badge variant="destructive">Bucket unreachable: {h.message}</Badge>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex flex-wrap items-end gap-3 text-sm">
          <label className="grid gap-1">
            Max file size (MB)
            <Input className="w-28" inputMode="numeric" value={maxFile} onChange={(e) => setMaxFile(e.target.value)} />
          </label>
          <label className="grid gap-1">
            Default quota per user (MB)
            <Input className="w-28" inputMode="numeric" value={quota} onChange={(e) => setQuota(e.target.value)} />
          </label>
          <Button onClick={saveLimits}>Save limits</Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead className="text-right">Used</TableHead>
              <TableHead className="text-right">Files</TableHead>
              <TableHead>Quota (MB)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.users.map((u) => (
              <TableRow key={u.userId}>
                <TableCell className="max-w-48 truncate">{u.email}</TableCell>
                <TableCell className="text-right tabular-nums">{formatBytes(u.usedBytes)}</TableCell>
                <TableCell className="text-right tabular-nums">{u.files}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Input
                      className="h-8 w-24"
                      inputMode="numeric"
                      aria-label={`Quota for ${u.email}`}
                      placeholder={u.customQuota ? undefined : "default"}
                      value={userQuota[u.userId] ?? (u.customQuota ? String(Math.round(u.quotaBytes / MB)) : "")}
                      onChange={(e) => setUserQuota((q) => ({ ...q, [u.userId]: e.target.value }))}
                    />
                    <Button size="sm" variant="ghost" onClick={() => saveUser(u.userId, userQuota[u.userId] ?? null)}>
                      Save
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
