"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOnline } from "@/components/offline-banner";
import { FILE_ROLE_LABELS, FILE_ROLES } from "@/lib/schemas/files";
import { uploadFile, type UploadedFile, type UploadMeta } from "@/lib/upload-client";

const ACCEPT = "application/pdf,image/jpeg,image/png,image/heic,image/heif,.heic,.heif";

/** Pick PDFs or photos (HEIC is converted to JPEG), choose what they are, upload with progress. */
export function UploadButton({
  testId,
  defaultRole = "OTHER",
  label = "Upload",
  onUploaded,
  size,
  variant,
}: {
  testId?: string | null;
  defaultRole?: UploadMeta["role"];
  label?: string;
  onUploaded?: (files: UploadedFile[]) => void;
  size?: "sm" | "default";
  variant?: "default" | "outline";
}) {
  const router = useRouter();
  const online = useOnline();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [role, setRole] = useState<UploadMeta["role"]>(defaultRole);
  const [progress, setProgress] = useState<number | null>(null);

  async function start() {
    const done: UploadedFile[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        setProgress((i / files.length) * 100);
        done.push(await uploadFile(files[i], { role, testId }, (f) => setProgress(((i + f) / files.length) * 100)));
      }
      toast.success(`Uploaded ${done.length} file${done.length === 1 ? "" : "s"}`);
      setFiles([]);
      onUploaded?.(done);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
      if (done.length) onUploaded?.(done);
    } finally {
      setProgress(null);
    }
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={ACCEPT}
        multiple
        hidden
        data-testid="file-input"
        onChange={(e) => {
          setFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <Button size={size} variant={variant} disabled={!online} title={online ? undefined : "Uploads need a connection"} onClick={() => input.current?.click()}>
        <UploadIcon /> {label}
      </Button>
      <Dialog open={files.length > 0} onOpenChange={(o) => !o && progress === null && setFiles([])}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload {files.length} file{files.length === 1 ? "" : "s"}</DialogTitle>
            <DialogDescription>{files.map((f) => f.name).join(", ")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="upload-role">What is it?</Label>
            <Select value={role} onValueChange={(v) => setRole(v as UploadMeta["role"])}>
              <SelectTrigger id="upload-role" className="w-full">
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
          </div>
          {progress !== null && <Progress value={progress} aria-label="Upload progress" />}
          <DialogFooter>
            <Button variant="outline" disabled={progress !== null} onClick={() => setFiles([])}>
              Cancel
            </Button>
            <Button onClick={start} disabled={progress !== null}>
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
