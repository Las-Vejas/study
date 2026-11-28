import "server-only";
import { z } from "zod";
import { storageLimitsSchema, userQuotaSchema } from "@/lib/schemas/admin";
import { id, qInt } from "@/lib/schemas/common";
import { fileListSchema, filePagesSchema, fileUpdateSchema, uploadCreateSchema } from "@/lib/schemas/files";
import * as adminStorage from "../services/admin-storage";
import * as backup from "../services/backup";
import * as files from "../services/files";
import { defineOp, McpContentResult, type McpContent } from "./types";

const empty = z.object({});
const UPLOAD_ONLY = "File bytes cannot come from an assistant; uploads happen in the app or over the REST API.";

export const fileOps = [
  defineOp({
    name: "file_upload_create",
    title: "Start an upload",
    description:
      "Step 1 of an upload: checks the size limit and quota, then returns a presigned URL. PUT the bytes there with the same Content-Type, then call POST /api/files/:id/confirm.",
    scope: "files",
    input: uploadCreateSchema,
    http: { method: "POST", path: "/api/files/uploads", status: 201 },
    mcp: { none: UPLOAD_ONLY },
    uses: [files.createUpload],
    run: (ctx, input) => files.createUpload(ctx.user.id, input),
  }),
  defineOp({
    name: "file_upload_confirm",
    title: "Confirm an upload",
    description: "Step 2 of an upload: checks the object is in the bucket with the announced size and makes the file available.",
    scope: "files",
    input: z.object({ id: id("File") }),
    http: { method: "POST", path: "/api/files/:id/confirm" },
    mcp: { none: UPLOAD_ONLY },
    uses: [files.confirmUpload],
    run: (ctx, input) => files.confirmUpload(ctx.user.id, input.id),
  }),
  defineOp({
    name: "file_list",
    title: "List files",
    description: "The user's uploaded PDFs and images (question papers, mark schemes, answers), newest first. Filter by test, role or kind.",
    scope: "read",
    input: fileListSchema,
    http: { method: "GET", path: "/api/files" },
    readOnly: true,
    uses: [files.listFiles],
    run: (ctx, input) => files.listFiles(ctx.user.id, input),
  }),
  defineOp({
    name: "file_get",
    title: "Get a file's details",
    description: "Name, type, size, page count, role and linked test of a file. Use file_get_pages to see its content.",
    scope: "read",
    input: z.object({ id: id("File") }),
    http: { method: "GET", path: "/api/files/:id" },
    readOnly: true,
    uses: [files.getFile],
    run: (ctx, input) => files.getFile(ctx.user.id, input.id),
  }),
  defineOp({
    name: "file_get_pages",
    title: "Look at a file",
    description:
      "Returns a file's pages as images you can read: PDF pages rendered to PNG (up to 5 pages per call; use from/to for longer files) plus the PDF's text layer when it has one. A photo is returned as it is.",
    scope: "files",
    input: filePagesSchema,
    http: { method: "GET", path: "/api/files/:id/pages" },
    readOnly: true,
    uses: [files.getFilePages],
    run: (ctx, input) => files.getFilePages(ctx.user.id, input),
    toMcp: (r) => {
      const res = r as Awaited<ReturnType<typeof files.getFilePages>>;
      const content: McpContent[] = [
        {
          type: "text",
          text: `${res.file.name} (${res.file.role}), pages ${res.from}-${res.to} of ${res.file.totalPages}.${res.morePages ? ` Call again with from=${res.to + 1} for more.` : ""}`,
        },
      ];
      for (const p of res.pages) {
        content.push({ type: "text", text: `Page ${p.page}:` });
        content.push({ type: "image", data: p.data, mimeType: p.mimeType });
      }
      if (res.text) content.push({ type: "text", text: `Text layer of pages ${res.from}-${res.to}:\n${res.text}` });
      return new McpContentResult(content);
    },
  }),
  defineOp({
    name: "file_page_image",
    title: "Page image",
    description: "One page of a file as an image (PNG for PDFs), for viewers.",
    scope: "files",
    input: z.object({ id: id("File"), page: qInt(1, 1000), width: qInt(100, 2000).default(1200) }),
    http: { method: "GET", path: "/api/files/:id/pages/:page" },
    mcp: { none: "file_get_pages gives assistants the same images with page text." },
    readOnly: true,
    uses: [files.filePageImage],
    run: (ctx, input) => files.filePageImage(ctx.user.id, input.id, input.page, input.width),
    toHttp: (r) => {
      const img = r as { mimeType: string; data: Buffer };
      return new Response(new Uint8Array(img.data), { headers: { "Content-Type": img.mimeType, "Cache-Control": "private, max-age=31536000, immutable" } });
    },
  }),
  defineOp({
    name: "file_content",
    title: "Download a file",
    description: "The file's bytes, streamed through the app.",
    scope: "files",
    input: z.object({ id: id("File"), download: z.enum(["0", "1"]).optional() }),
    http: { method: "GET", path: "/api/files/:id/content" },
    mcp: { none: "Assistants read files through file_get_pages (images and text)." },
    readOnly: true,
    uses: [files.fileContent],
    run: async (ctx, input) => ({ ...(await files.fileContent(ctx.user.id, input.id)), download: input.download === "1" }),
    toHttp: (r) => {
      const f = r as Awaited<ReturnType<typeof files.fileContent>> & { download: boolean };
      return new Response(f.body, {
        headers: {
          "Content-Type": f.mimeType,
          "Content-Length": String(f.size),
          "Content-Disposition": `${f.download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(f.name)}`,
          "Cache-Control": "private, max-age=31536000, immutable",
        },
      });
    },
  }),
  defineOp({
    name: "file_download_url",
    title: "Download link",
    description: "A presigned link to download the file directly from storage, valid for 5 minutes. Give it to the user if they ask for the original file.",
    scope: "files",
    input: z.object({ id: id("File") }),
    http: { method: "GET", path: "/api/files/:id/download-url" },
    readOnly: true,
    uses: [files.fileDownloadUrl],
    run: (ctx, input) => files.fileDownloadUrl(ctx.user.id, input.id),
  }),
  defineOp({
    name: "file_update",
    title: "Rename or relink a file",
    description: "Rename a file, change its role (question paper, mark scheme, my answers, other) or the test it belongs to.",
    scope: "write",
    input: fileUpdateSchema,
    http: { method: "PATCH", path: "/api/files/:id" },
    idempotent: true,
    uses: [files.updateFile],
    run: (ctx, input) => files.updateFile(ctx.user.id, input),
  }),
  defineOp({
    name: "file_delete",
    title: "Delete a file",
    description: "Permanently delete a file from storage. Confirm with the user first.",
    scope: "files",
    input: z.object({ id: id("File") }),
    http: { method: "DELETE", path: "/api/files/:id" },
    destructive: true,
    uses: [files.deleteFile],
    run: (ctx, input) => files.deleteFile(ctx.user.id, input.id),
  }),
  defineOp({
    name: "file_usage",
    title: "Storage usage",
    description: "Bytes used, the user's quota, the per-file size limit and the number of files.",
    scope: "read",
    input: empty,
    http: { method: "GET", path: "/api/files/usage" },
    readOnly: true,
    uses: [files.getStorageUsage, files.getStorageLimits],
    run: (ctx) => files.getStorageUsage(ctx.user.id),
  }),
  defineOp({
    name: "data_backup",
    title: "Full backup",
    description: "A ZIP with questions.csv (importable), sessions.csv, tests.csv and every uploaded file.",
    scope: "files",
    input: empty,
    http: { method: "GET", path: "/api/backup" },
    mcp: { none: "A binary ZIP download for the user, not something an assistant can use." },
    readOnly: true,
    uses: [backup.buildBackup],
    run: (ctx) => backup.buildBackup(ctx.user.id),
    toHttp: (r) =>
      new Response(r as ReadableStream, {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="study-tracker-backup-${new Date().toISOString().slice(0, 10)}.zip"`,
        },
      }),
  }),
  defineOp({
    name: "data_export_csv",
    title: "Export the question log",
    description: "The question log as CSV in the import format.",
    scope: "read",
    input: empty,
    http: { method: "GET", path: "/api/export" },
    readOnly: true,
    uses: [backup.exportQuestionsCsv],
    run: (ctx) => backup.exportQuestionsCsv(ctx.user.id),
    toHttp: (r) => new Response(r as string, { headers: { "Content-Type": "text/csv; charset=utf-8" } }),
  }),

  defineOp({
    name: "admin_storage",
    title: "Storage overview",
    description: "Superadmin: storage used per user and in total, quotas, limits and whether the bucket is reachable.",
    scope: "admin",
    input: empty,
    http: { method: "GET", path: "/api/admin/storage" },
    readOnly: true,
    uses: [adminStorage.adminStorageOverview],
    run: () => adminStorage.adminStorageOverview(),
  }),
  defineOp({
    name: "admin_activity",
    title: "App activity",
    description: "Superadmin: Claude inbox tasks by status and study time across the app (counts only).",
    scope: "admin",
    input: empty,
    http: { method: "GET", path: "/api/admin/activity" },
    readOnly: true,
    uses: [adminStorage.adminActivityOverview],
    run: () => adminStorage.adminActivityOverview(),
  }),
  defineOp({
    name: "admin_storage_limits",
    title: "Set storage limits",
    description: "Superadmin: set the per-file size limit and the default per-user quota (MB).",
    scope: "admin",
    input: storageLimitsSchema,
    http: { method: "PATCH", path: "/api/admin/storage" },
    idempotent: true,
    uses: [adminStorage.adminSetStorageLimits],
    run: (_ctx, input) => adminStorage.adminSetStorageLimits(input),
  }),
  defineOp({
    name: "admin_user_quota",
    title: "Set a user's quota",
    description: "Superadmin: set one user's storage quota in MB, or null for the default.",
    scope: "admin",
    input: userQuotaSchema,
    http: { method: "PUT", path: "/api/admin/users/:userId/quota" },
    idempotent: true,
    uses: [adminStorage.adminSetUserQuota],
    run: (_ctx, input) => adminStorage.adminSetUserQuota(input),
  }),
];
