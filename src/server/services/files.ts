import "server-only";
import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { fileListSchema, filePagesSchema, fileUpdateSchema, uploadCreateSchema } from "@/lib/schemas/files";
import { MAX_PAGES_PER_CALL } from "@/lib/schemas/files";
import { ApiError } from "../api";
import { db } from "../db";
import { forgetPdf, pdfPageCount, pdfText, renderPdfPage } from "../pdf";
import { deleteObject, getObject, getObjectBytes, headObject, presignGet, presignPut, requireStorage } from "../storage";

export const DEFAULT_MAX_FILE_BYTES = 25 * 1024 * 1024;
export const DEFAULT_QUOTA_BYTES = 1024 * 1024 * 1024;
/** Unconfirmed uploads older than this are cleaned up. */
const PENDING_TTL_MS = 24 * 3600_000;

const fileSelect = {
  id: true,
  name: true,
  mimeType: true,
  size: true,
  pages: true,
  status: true,
  role: true,
  testId: true,
  createdAt: true,
  confirmedAt: true,
  test: { select: { id: true, title: true } },
} satisfies Prisma.FileSelect;

// ---------- Limits ----------

async function setting(key: string, fallback: number): Promise<number> {
  const row = await db.appSetting.findUnique({ where: { key } });
  return typeof row?.value === "number" ? row.value : fallback;
}

export async function getStorageLimits() {
  const [maxFileBytes, defaultQuotaBytes] = await Promise.all([
    setting("storage.maxFileBytes", DEFAULT_MAX_FILE_BYTES),
    setting("storage.defaultQuotaBytes", DEFAULT_QUOTA_BYTES),
  ]);
  return { maxFileBytes, defaultQuotaBytes };
}

export async function getStorageUsage(userId: string) {
  const [limits, user, agg] = await Promise.all([
    getStorageLimits(),
    db.user.findUniqueOrThrow({ where: { id: userId }, select: { storageQuotaBytes: true } }),
    db.file.aggregate({ where: { userId, status: "READY" }, _sum: { size: true }, _count: true }),
  ]);
  const quotaBytes = user.storageQuotaBytes !== null ? Number(user.storageQuotaBytes) : limits.defaultQuotaBytes;
  const usedBytes = agg._sum.size ?? 0;
  return { usedBytes, quotaBytes, files: agg._count, maxFileBytes: limits.maxFileBytes, percent: quotaBytes ? (usedBytes / quotaBytes) * 100 : 0 };
}

// ---------- Upload ----------

function safeName(name: string) {
  return name.replace(/[^\w.\- ()]+/g, "_").slice(0, 120) || "file";
}

async function assertTest(userId: string, testId: string | null | undefined) {
  if (!testId) return;
  const t = await db.test.findFirst({ where: { id: testId, userId }, select: { id: true } });
  if (!t) throw new ApiError(400, "Validation failed", { testId: "Test not found" });
}

async function cleanupPending(userId: string) {
  const stale = await db.file.findMany({ where: { userId, status: "PENDING", createdAt: { lt: new Date(Date.now() - PENDING_TTL_MS) } } });
  for (const f of stale) {
    await deleteObject(f.key).catch(() => {});
    await db.file.delete({ where: { id: f.id } }).catch(() => {});
  }
}

/**
 * Step 1 of an upload: checks the size limit and quota, records a pending file
 * and returns a presigned URL the browser PUTs the bytes to (with the same
 * Content-Type). Step 2 is confirmUpload.
 */
export async function createUpload(userId: string, input: z.output<typeof uploadCreateSchema>) {
  requireStorage();
  await assertTest(userId, input.testId);
  await cleanupPending(userId);
  const usage = await getStorageUsage(userId);
  if (input.size > usage.maxFileBytes) {
    throw new ApiError(413, `Files can be at most ${Math.round(usage.maxFileBytes / 1024 / 1024)} MB`, { size: "Too large" });
  }
  const pending = await db.file.aggregate({ where: { userId, status: "PENDING" }, _sum: { size: true } });
  if (usage.usedBytes + (pending._sum.size ?? 0) + input.size > usage.quotaBytes) {
    throw new ApiError(413, "This upload would go over your storage quota. Delete some files first.", { size: "Over quota" });
  }
  const file = await db.file.create({
    data: { userId, key: "", name: input.name, mimeType: input.mimeType, size: input.size, role: input.role, testId: input.testId ?? null },
  });
  const key = `u/${userId}/${file.id}/${safeName(input.name)}`;
  await db.file.update({ where: { id: file.id }, data: { key } });
  return {
    file: { id: file.id, name: file.name, status: file.status },
    upload: { method: "PUT" as const, url: await presignPut(key, input.mimeType), headers: { "Content-Type": input.mimeType }, expiresInSeconds: 900 },
  };
}

/** Step 2: checks the object really is in the bucket with the declared size, then marks the file ready. */
export async function confirmUpload(userId: string, id: string) {
  const file = await db.file.findFirst({ where: { id, userId } });
  if (!file) throw new ApiError(404, "File not found");
  if (file.status === "READY") return getFile(userId, id);
  const head = await headObject(file.key);
  if (!head) throw new ApiError(409, "The upload has not reached storage yet");
  const limits = await getStorageLimits();
  if (head.size !== file.size || head.size > limits.maxFileBytes) {
    await deleteObject(file.key);
    await db.file.delete({ where: { id } });
    throw new ApiError(422, "The uploaded file does not match what was announced; it was removed");
  }
  let pages = 1;
  if (file.mimeType === "application/pdf") {
    pages = await pdfPageCount(file.id, () => getObjectBytes(file.key)).catch(async (err) => {
      await deleteObject(file.key);
      await db.file.delete({ where: { id } });
      throw err instanceof ApiError && err.status === 422 ? new ApiError(422, "That is not a readable PDF") : err;
    });
  }
  await db.file.update({ where: { id }, data: { status: "READY", pages, confirmedAt: new Date() } });
  return getFile(userId, id);
}

// ---------- Reading ----------

export async function listFiles(userId: string, f: z.output<typeof fileListSchema>) {
  return db.file.findMany({
    where: {
      userId,
      status: "READY",
      ...(f.testId ? { testId: f.testId } : {}),
      ...(f.role ? { role: f.role } : {}),
      ...(f.kind ? { mimeType: f.kind === "pdf" ? "application/pdf" : { startsWith: "image/" } } : {}),
    },
    select: fileSelect,
    orderBy: { createdAt: "desc" },
    take: f.limit ?? 200,
  });
}

export async function getFile(userId: string, id: string) {
  const f = await db.file.findFirst({ where: { id, userId }, select: fileSelect });
  if (!f) throw new ApiError(404, "File not found");
  return f;
}

async function readyFile(userId: string, id: string) {
  const f = await db.file.findFirst({ where: { id, userId } });
  if (!f) throw new ApiError(404, "File not found");
  if (f.status !== "READY") throw new ApiError(409, "This upload has not been confirmed yet");
  return f;
}

export async function updateFile(userId: string, input: z.output<typeof fileUpdateSchema>) {
  await readyFile(userId, input.id);
  await assertTest(userId, input.testId);
  await db.file.update({
    where: { id: input.id },
    data: { name: input.name, role: input.role, ...(input.testId !== undefined ? { testId: input.testId } : {}) },
  });
  return getFile(userId, input.id);
}

/** Deletes the file's object from the bucket and its record. */
export async function deleteFile(userId: string, id: string) {
  const f = await db.file.findFirst({ where: { id, userId } });
  if (!f) throw new ApiError(404, "File not found");
  await deleteObject(f.key);
  await db.file.delete({ where: { id } });
  await forgetPdf(id);
  return { deleted: id };
}

/** A presigned download link valid for 5 minutes. */
export async function fileDownloadUrl(userId: string, id: string) {
  const f = await readyFile(userId, id);
  return { url: await presignGet(f.key, f.name), expiresInSeconds: 300 };
}

/** The file's bytes, streamed through the app (stable URL, so the service worker can cache it). */
export async function fileContent(userId: string, id: string) {
  const f = await readyFile(userId, id);
  const res = await getObject(f.key);
  return { body: res.body, mimeType: f.mimeType, name: f.name, size: f.size };
}

/** One page as PNG (PDF) or the image itself, for the in-app viewer. */
export async function filePageImage(userId: string, id: string, page: number, width = 1200) {
  const f = await readyFile(userId, id);
  if (!f.mimeType.startsWith("application/pdf")) {
    if (page !== 1) throw new ApiError(404, "Images have one page");
    return { mimeType: f.mimeType, data: await getObjectBytes(f.key) };
  }
  if (page < 1 || page > (f.pages ?? 1)) throw new ApiError(404, `This PDF has ${f.pages} page(s)`);
  return { mimeType: "image/png", data: await renderPdfPage(f.id, page, width, () => getObjectBytes(f.key)) };
}

/**
 * Pages for an assistant: PDF pages rendered to PNG (at most 5 per call) plus
 * their text layer when there is one; an image file is returned as it is.
 */
export async function getFilePages(userId: string, input: z.output<typeof filePagesSchema>) {
  const f = await readyFile(userId, input.id);
  const isPdf = f.mimeType === "application/pdf";
  const total = f.pages ?? 1;
  const from = Math.min(input.from, total);
  const to = Math.min(input.to ?? from, total, from + MAX_PAGES_PER_CALL - 1);
  if (to < from) throw new ApiError(400, "Validation failed", { to: "Must be at least from" });
  const pages: { page: number; mimeType: string; data: string }[] = [];
  for (let p = from; p <= to; p++) {
    const img = await filePageImage(userId, f.id, p, input.width);
    pages.push({ page: p, mimeType: img.mimeType, data: img.data.toString("base64") });
  }
  const text = isPdf && input.text ? await pdfText(f.id, from, to, () => getObjectBytes(f.key)) : "";
  return {
    file: { id: f.id, name: f.name, role: f.role, mimeType: f.mimeType, totalPages: total },
    from,
    to,
    morePages: to < total,
    text: text || null,
    pages,
  };
}
