import { z } from "zod";
import { id, qInt } from "./common";

export const FILE_ROLES = ["QUESTION_PAPER", "MARK_SCHEME", "MY_ANSWER", "OTHER"] as const;
export const FILE_ROLE_LABELS: Record<(typeof FILE_ROLES)[number], string> = {
  QUESTION_PAPER: "Question paper",
  MARK_SCHEME: "Mark scheme",
  MY_ANSWER: "My answers",
  OTHER: "Other",
};
/** HEIC photos are converted to JPEG in the browser before upload. */
export const ALLOWED_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"] as const;

export const uploadCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  mimeType: z.enum(ALLOWED_MIME_TYPES, { error: "Only PDF, JPEG and PNG files can be uploaded (HEIC photos are converted to JPEG first)" }),
  size: z.number().int().min(1),
  role: z.enum(FILE_ROLES).default("OTHER"),
  testId: z.string().nullish(),
});

export const fileListSchema = z.object({
  testId: z.string().optional(),
  role: z.enum(FILE_ROLES).optional(),
  kind: z.enum(["pdf", "image"]).optional(),
  limit: qInt(1, 500).optional(),
});

export const fileUpdateSchema = z.object({
  id: id("File"),
  name: z.string().trim().min(1).max(200).optional(),
  role: z.enum(FILE_ROLES).optional(),
  testId: z.string().nullish(),
});

export const filePagesSchema = z.object({
  id: id("File"),
  from: qInt(1, 1000).default(1).describe("First page (1-based)"),
  to: qInt(1, 1000).optional().describe("Last page; at most 5 pages per call. Default: same as from"),
  width: qInt(400, 2000).default(1400).describe("Image width in pixels"),
  text: z.union([z.boolean(), z.enum(["true", "false"])]).transform((v) => v === true || v === "true").default(true).describe("Also return the PDF's text layer"),
});

export const MAX_PAGES_PER_CALL = 5;
