import { z } from "zod";

export const storageLimitsSchema = z.object({
  maxFileMb: z.number().min(1).max(500).optional().describe("Largest single file, in MB"),
  defaultQuotaMb: z.number().min(10).max(1_000_000).optional().describe("Storage per user unless set per user, in MB"),
});

export const userQuotaSchema = z.object({
  userId: z.string().min(1),
  quotaMb: z.number().min(0).max(1_000_000).nullable().describe("null = use the default quota"),
});
