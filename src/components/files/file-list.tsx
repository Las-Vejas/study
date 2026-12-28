import Link from "next/link";
import { FileTextIcon, ImageIcon } from "lucide-react";
import { FILE_ROLE_LABELS } from "@/lib/schemas/files";
import { formatBytes } from "@/lib/upload-client";
import { formatDate } from "@/lib/timezone";

export interface FileRow {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  pages: number | null;
  role: keyof typeof FILE_ROLE_LABELS;
  createdAt: Date | string;
  test: { id: string; title: string } | null;
}

export function FileList({ files, timeZone, showTest = true, empty = "No files yet." }: { files: FileRow[]; timeZone: string; showTest?: boolean; empty?: string }) {
  if (files.length === 0) return <p className="py-4 text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="rows">
      {files.map((f) => {
        const Icon = f.mimeType === "application/pdf" ? FileTextIcon : ImageIcon;
        return (
          <li key={f.id}>
            <Link href={`/files/${f.id}`} className="flex items-center gap-3 group py-2.5">
              <Icon className="size-5 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-[550] group-hover:underline">{f.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {formatDate(f.createdAt, timeZone)}, {formatBytes(f.size)}
                  {f.mimeType === "application/pdf" && f.pages ? `, ${f.pages} page${f.pages === 1 ? "" : "s"}` : ""}
                  {showTest && f.test ? `, ${f.test.title}` : ""}
                </span>
              </span>
              <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">{FILE_ROLE_LABELS[f.role]}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
