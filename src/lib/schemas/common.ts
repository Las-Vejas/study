import { z } from "zod";

/** ISO 8601 date-time with an offset or Z, e.g. "2026-12-01T09:00:00Z". */
export const dateTime = (label = "Date") =>
  z.iso.datetime({ offset: true, error: `${label} must be an ISO date-time, e.g. 2026-12-01T09:00:00Z` });

export const optionalDateTime = (label?: string) => dateTime(label).optional();

/** An id, or (for subjects) a name or code that the server resolves. */
export const subjectRef = z.string().min(1).describe("Subject id, name or code (e.g. \"Physics\" or \"9702\")");
export const topicRef = z
  .union([z.string().min(1), z.number().int()])
  .transform(String)
  .describe("Topic id, number or name within the subject");

export const id = (what: string) => z.string().min(1).describe(`${what} id`);

export const text = (max: number) => z.string().trim().max(max);
export const optionalText = (max = 2000) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

/** Query-string friendly integer. */
export const qInt = (min: number, max: number) => z.coerce.number().int().min(min).max(max);
/** Query-string friendly boolean ("true"/"false"/"1"/"0"). */
export const qBool = z
  .union([z.boolean(), z.enum(["true", "false", "1", "0"])])
  .transform((v) => v === true || v === "true" || v === "1");

/** Client-generated id that makes a create request safe to replay (offline queue). */
export const clientId = z
  .string()
  .min(8)
  .max(64)
  .regex(/^[A-Za-z0-9_-]+$/)
  .optional()
  .describe("Optional client-generated id; sending the same id twice creates only one record");
