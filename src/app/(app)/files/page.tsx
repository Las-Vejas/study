import type { Metadata } from "next";
import Link from "next/link";
import { ArchiveIcon } from "lucide-react";
import { FileList } from "@/components/files/file-list";
import { UploadButton } from "@/components/files/upload-button";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FILE_ROLE_LABELS, FILE_ROLES } from "@/lib/schemas/files";
import { formatBytes } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { getStorageUsage, listFiles } from "@/server/services/files";
import { storageConfig } from "@/server/storage";

export const metadata: Metadata = { title: "Files" };

export default async function FilesPage({ searchParams }: PageProps<"/files">) {
  const user = await requireUser();
  const sp = await searchParams;
  const role = FILE_ROLES.find((r) => r === sp.role);
  const configured = !!storageConfig();
  const [files, usage] = configured ? await Promise.all([listFiles(user.id, { role }), getStorageUsage(user.id)]) : [[], null];
  return (
    <>
      <PageHeader title="Files" description="Past papers, mark schemes and photos of your answers. Recently opened files stay available offline.">
        <Button asChild variant="outline">
          <a href="/api/backup" download>
            <ArchiveIcon /> Full backup
          </a>
        </Button>
        {configured && <UploadButton />}
      </PageHeader>
      {!configured ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">File storage is not set up on this server. An administrator needs to set the S3_* environment variables.</CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="grid gap-4">
            {usage && (
              <div>
                <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                  <span>
                    {formatBytes(usage.usedBytes)} of {formatBytes(usage.quotaBytes)} used
                  </span>
                  <span>Up to {formatBytes(usage.maxFileBytes)} per file</span>
                </div>
                <Progress value={usage.percent} aria-label="Storage used" />
              </div>
            )}
            <nav className="flex flex-wrap gap-1 text-xs" aria-label="Filter by role">
              {[undefined, ...FILE_ROLES].map((r) => (
                <Link
                  key={r ?? "all"}
                  href={r ? `/files?role=${r}` : "/files"}
                  className={cn("rounded-full bg-muted px-2.5 py-1 text-muted-foreground transition-colors hover:text-foreground", role === r && "bg-foreground text-background hover:text-background")}
                >
                  {r ? FILE_ROLE_LABELS[r] : "All"}
                </Link>
              ))}
            </nav>
            <FileList files={files} timeZone={user.timeZone} empty="No files yet. Upload a past paper or a photo of your answers." />
          </CardContent>
        </Card>
      )}
    </>
  );
}
