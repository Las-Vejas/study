"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, SparklesIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/client-api";
import { FILE_ROLE_LABELS, FILE_ROLES } from "@/lib/schemas/files";
import { cn } from "@/lib/utils";

interface ViewerFile {
  id: string;
  name: string;
  mimeType: string;
  pages: number | null;
  role: (typeof FILE_ROLES)[number];
}

/** In-app viewer: PDF pages (rendered on the server) with thumbnails, or the image itself. */
export function FileViewer({ file }: { file: ViewerFile }) {
  const router = useRouter();
  const isPdf = file.mimeType === "application/pdf";
  const total = file.pages ?? 1;
  const [page, setPage] = useState(1);
  const [role, setRole] = useState(file.role);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") setPage((p) => Math.min(total, p + 1));
      if (e.key === "ArrowLeft") setPage((p) => Math.max(1, p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  async function changeRole(r: string) {
    setRole(r as ViewerFile["role"]);
    await api(`/api/files/${file.id}`, { method: "PATCH", body: { role: r } });
    toast.success("Saved");
    router.refresh();
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={role} onValueChange={changeRole}>
          <SelectTrigger className="w-44" aria-label="File role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FILE_ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {FILE_ROLE_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button asChild variant="outline">
          <a href={`/api/files/${file.id}/content?download=1`}>
            <DownloadIcon /> Download
          </a>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/inbox/new?fileId=${file.id}${file.role === "QUESTION_PAPER" ? "&kind=EXTRACT_QUESTIONS" : ""}`}>
            <SparklesIcon /> Send to Claude
          </Link>
        </Button>
        <Button variant="ghost" className="text-destructive" onClick={() => setDeleting(true)}>
          <Trash2Icon /> Delete
        </Button>
        {isPdf && (
          <div className="ml-auto flex items-center gap-1 text-sm">
            <Button size="icon" variant="outline" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <ChevronLeftIcon />
            </Button>
            <span className="w-20 text-center tabular-nums" aria-live="polite">
              {page} / {total}
            </span>
            <Button size="icon" variant="outline" aria-label="Next page" disabled={page >= total} onClick={() => setPage(page + 1)}>
              <ChevronRightIcon />
            </Button>
          </div>
        )}
      </div>

      {isPdf ? (
        <div className="grid gap-4 md:grid-cols-[8rem_1fr]">
          <ol className="order-2 flex gap-2 overflow-x-auto pb-2 md:order-1 md:max-h-[80dvh] md:flex-col md:overflow-y-auto md:pb-0" aria-label="Pages">
            {Array.from({ length: total }, (_, i) => i + 1).map((p) => (
              <li key={p} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setPage(p)}
                  aria-label={`Page ${p}`}
                  aria-current={p === page}
                  className={cn("block w-20 overflow-hidden rounded-md border-2 bg-white md:w-full", p === page ? "border-primary" : "border-transparent")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/api/files/${file.id}/pages/${p}?width=200`} alt="" loading="lazy" className="w-full" />
                  <span className="block bg-muted py-0.5 text-center text-[10px] text-muted-foreground">{p}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="order-1 overflow-hidden rounded-xl border bg-white md:order-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={page} src={`/api/files/${file.id}/pages/${page}?width=1400`} alt={`${file.name}, page ${page}`} className="mx-auto w-full max-w-4xl" data-testid="pdf-page" />
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/files/${file.id}/content`} alt={file.name} className="mx-auto max-h-[85dvh] object-contain" />
        </div>
      )}

      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title="Delete this file?"
        description="It is removed from storage for good."
        onConfirm={async () => {
          await api(`/api/files/${file.id}`, { method: "DELETE" });
          toast.success("File deleted");
          router.push("/files");
          router.refresh();
        }}
      />
    </div>
  );
}
