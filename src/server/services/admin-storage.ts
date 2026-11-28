import "server-only";
import type { z } from "zod";
import type { storageLimitsSchema, userQuotaSchema } from "@/lib/schemas/admin";
import { ApiError } from "../api";
import { db } from "../db";
import { storageHealth } from "../storage";
import { getStorageLimits } from "./files";

/** Storage per user and in total, the limits, and whether the bucket is reachable. */
export async function adminStorageOverview() {
  const [limits, users, byUser, health] = await Promise.all([
    getStorageLimits(),
    db.user.findMany({ select: { id: true, name: true, email: true, storageQuotaBytes: true }, orderBy: { email: "asc" } }),
    db.file.groupBy({ by: ["userId"], where: { status: "READY" }, _sum: { size: true }, _count: true }),
    storageHealth(),
  ]);
  const usage = new Map(byUser.map((u) => [u.userId, { bytes: u._sum.size ?? 0, files: u._count }]));
  const rows = users.map((u) => ({
    userId: u.id,
    name: u.name,
    email: u.email,
    usedBytes: usage.get(u.id)?.bytes ?? 0,
    files: usage.get(u.id)?.files ?? 0,
    quotaBytes: u.storageQuotaBytes !== null ? Number(u.storageQuotaBytes) : limits.defaultQuotaBytes,
    customQuota: u.storageQuotaBytes !== null,
  }));
  return {
    limits,
    totalBytes: rows.reduce((a, r) => a + r.usedBytes, 0),
    totalFiles: rows.reduce((a, r) => a + r.files, 0),
    users: rows.sort((a, b) => b.usedBytes - a.usedBytes),
    health,
  };
}

export async function adminSetStorageLimits(input: z.output<typeof storageLimitsSchema>) {
  const entries = [
    ["storage.maxFileBytes", input.maxFileMb],
    ["storage.defaultQuotaBytes", input.defaultQuotaMb],
  ] as const;
  for (const [key, mb] of entries) {
    if (mb === undefined) continue;
    const value = Math.round(mb * 1024 * 1024);
    await db.appSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
  }
  return getStorageLimits();
}

/** Sets one user's quota in MB, or null to use the default. */
export async function adminSetUserQuota(input: z.output<typeof userQuotaSchema>) {
  const user = await db.user.findUnique({ where: { id: input.userId } });
  if (!user) throw new ApiError(404, "User not found");
  await db.user.update({
    where: { id: input.userId },
    data: { storageQuotaBytes: input.quotaMb === null ? null : BigInt(Math.round(input.quotaMb * 1024 * 1024)) },
  });
  return { userId: input.userId, quotaMb: input.quotaMb };
}

/** App-wide Claude inbox activity and study time (counts only, never content). */
export async function adminActivityOverview() {
  const since30 = new Date(Date.now() - 30 * 86400_000);
  const since7 = new Date(Date.now() - 7 * 86400_000);
  const [byStatus, created30, study30, study7, activeStudents] = await Promise.all([
    db.aiTask.groupBy({ by: ["status"], _count: true }),
    db.aiTask.count({ where: { createdAt: { gte: since30 } } }),
    db.studySession.aggregate({ where: { startedAt: { gte: since30 } }, _sum: { focusedSeconds: true }, _count: true }),
    db.studySession.aggregate({ where: { startedAt: { gte: since7 } }, _sum: { focusedSeconds: true } }),
    db.studySession.groupBy({ by: ["userId"], where: { startedAt: { gte: since7 } } }),
  ]);
  const tasks = Object.fromEntries(byStatus.map((r) => [r.status, r._count])) as Record<string, number>;
  return {
    tasks: {
      waiting: (tasks.WAITING ?? 0) + (tasks.IN_PROGRESS ?? 0),
      needsReview: tasks.NEEDS_REVIEW ?? 0,
      done: tasks.DONE ?? 0,
      failed: tasks.FAILED ?? 0,
      cancelled: tasks.CANCELLED ?? 0,
      createdLast30Days: created30,
    },
    study: {
      secondsLast7Days: study7._sum.focusedSeconds ?? 0,
      secondsLast30Days: study30._sum.focusedSeconds ?? 0,
      sessionsLast30Days: study30._count,
      usersStudyingLast7Days: activeStudents.length,
    },
  };
}
