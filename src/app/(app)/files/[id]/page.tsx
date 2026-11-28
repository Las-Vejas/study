import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileViewer } from "@/components/files/file-viewer";
import { PageHeader } from "@/components/page-header";
import { formatBytes } from "@/lib/upload-client";
import { formatDate } from "@/lib/timezone";
import { ApiError } from "@/server/api";
import { requireUser } from "@/server/auth";
import { getFile } from "@/server/services/files";

export const metadata: Metadata = { title: "File" };

export default async function FilePage({ params }: PageProps<"/files/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const file = await getFile(user.id, id).catch((err) => {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  });
  if (file.status !== "READY") notFound();
  return (
    <>
      <PageHeader
        title={file.name}
        description={
          <>
            {formatDate(file.createdAt, user.timeZone)} · {formatBytes(file.size)}
            {file.test && (
              <>
                {" · "}
                <Link className="underline" href={`/tests/${file.test.id}`}>
                  {file.test.title}
                </Link>
              </>
            )}
          </>
        }
      />
      <FileViewer file={{ id: file.id, name: file.name, mimeType: file.mimeType, pages: file.pages, role: file.role }} />
    </>
  );
}
