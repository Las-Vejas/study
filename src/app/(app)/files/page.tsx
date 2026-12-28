import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import { ArchiveIcon } from "lucide-react";
import { FileList } from "@/components/files/file-list";
import { UploadButton } from "@/components/files/upload-button";
import { FilterLinks } from "@/components/filter-links";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { FILE_ROLE_LABELS, FILE_ROLES } from "@/lib/schemas/files";
import { formatBytes } from "@/lib/upload-client";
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
    <Screen
      title="Files"
      detail={files.length ? `${files.length} file${files.length === 1 ? "" : "s"}${role ? `, ${FILE_ROLE_LABELS[role].toLowerCase()}` : ""}` : "Past papers, mark schemes and your answers"}
      actions={configured && <UploadButton />}
      aside={
        <Section title="Storage" className="max-md:mt-10">
          {usage && (
            <>
              <Progress value={usage.percent} aria-label="Storage used" />
              <p className="mt-2 text-muted-foreground">
                {formatBytes(usage.usedBytes)} of {formatBytes(usage.quotaBytes)} used, up to {formatBytes(usage.maxFileBytes)} per file.
              </p>
            </>
          )}
          <p className="mt-2 text-muted-foreground">Files you opened recently stay available offline.</p>
          <Button asChild variant="outline" className="mt-4">
            <a href="/api/backup" download>
              <ArchiveIcon /> Full backup
            </a>
          </Button>
        </Section>
      }
    >
      {!configured ? (
        <p className="text-muted-foreground">File storage is not set up on this server. An administrator needs to set the S3_* environment variables.</p>
      ) : (
        <div className="grid gap-3">
          <FilterLinks
            label="Filter by role"
            items={[undefined, ...FILE_ROLES].map((r) => ({
              key: r ?? "all",
              href: r ? `/files?role=${r}` : "/files",
              label: r ? FILE_ROLE_LABELS[r] : "All",
              active: role === r,
            }))}
          />
          <FileList files={files} timeZone={user.timeZone} empty="No files yet. Upload a past paper or a photo of your answers." />
        </div>
      )}
    </Screen>
  );
}
