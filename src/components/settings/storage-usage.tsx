import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatBytes } from "@/lib/upload-client";
import { getStorageUsage } from "@/server/services/files";
import { storageConfig } from "@/server/storage";

/** Storage used against the quota. */
export async function StorageUsage({ userId }: { userId: string }) {
  if (!storageConfig()) return null;
  const u = await getStorageUsage(userId);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Storage</CardTitle>
        <CardDescription>
          {u.files} file{u.files === 1 ? "" : "s"}. Files can be up to {formatBytes(u.maxFileBytes)} each. <Link className="underline" href="/files">Manage files</Link>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-1 flex justify-between text-sm">
          <span>{formatBytes(u.usedBytes)} used</span>
          <span className="text-muted-foreground">of {formatBytes(u.quotaBytes)}</span>
        </div>
        <Progress value={u.percent} aria-label="Storage used" />
      </CardContent>
    </Card>
  );
}
