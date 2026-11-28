// Browser side of an upload: convert HEIC photos to JPEG, shrink very large
// photos, ask the API for a presigned URL, PUT the bytes straight to the
// bucket, then confirm.
import { api } from "./client-api";

/** Photos above this are resized so they stay readable for Claude (which limits image size). */
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_EDGE = 3000;

export interface UploadMeta {
  role: "QUESTION_PAPER" | "MARK_SCHEME" | "MY_ANSWER" | "OTHER";
  testId?: string | null;
}

export interface UploadedFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  pages: number | null;
}

function isHeic(file: File) {
  return /image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
}

async function toJpeg(blob: Blob, name: string, maxEdge = MAX_IMAGE_EDGE): Promise<File> {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const out = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not convert the image"))), "image/jpeg", 0.85));
  return new File([out], name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
}

/** HEIC becomes JPEG; oversized photos are scaled down; PDFs and small images are left alone. */
export async function prepareFile(file: File): Promise<File> {
  if (isHeic(file)) {
    const { default: heic2any } = await import("heic2any");
    const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
    const blob = Array.isArray(converted) ? converted[0] : converted;
    return blob.size > MAX_IMAGE_BYTES ? toJpeg(blob, file.name) : new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  }
  if (file.type.startsWith("image/") && file.size > MAX_IMAGE_BYTES) return toJpeg(file, file.name);
  return file;
}

function put(url: string, file: File, onProgress?: (fraction: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection (and the bucket's CORS rule)."));
    xhr.send(file);
  });
}

export async function uploadFile(original: File, meta: UploadMeta, onProgress?: (fraction: number) => void): Promise<UploadedFile> {
  if (typeof navigator !== "undefined" && !navigator.onLine) throw new Error("Uploads need a connection.");
  const file = await prepareFile(original);
  const { file: created, upload } = await api<{ file: { id: string }; upload: { url: string } }>("/api/files/uploads", {
    body: { name: file.name, mimeType: file.type, size: file.size, role: meta.role, testId: meta.testId ?? null },
  });
  await put(upload.url, file, onProgress);
  return api<UploadedFile>(`/api/files/${created.id}/confirm`, { method: "POST" });
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}
