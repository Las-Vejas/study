import "server-only";
import { ApiError } from "./api";
import { db } from "./db";

/** Signs a user out everywhere: deletes sessions and revokes every token. */
export async function signOutEverywhere(userId: string) {
  await db.$transaction([
    db.session.deleteMany({ where: { userId } }),
    db.accessToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
}

/** Refuses changes that would leave no active superadmin. */
export async function assertNotLastSuperadmin(userId: string) {
  const others = await db.user.count({
    where: { role: "SUPERADMIN", disabledAt: null, id: { not: userId }, passwordHash: { not: "" } },
  });
  if (others === 0) throw new ApiError(409, "This is the last active superadmin. Make someone else superadmin first.");
}

export function listUsersWithCounts() {
  return db.user.findMany({
    orderBy: [{ role: "desc" }, { createdAt: "asc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      timezone: true,
      disabledAt: true,
      lastLoginAt: true,
      createdAt: true,
      passwordHash: true,
      _count: { select: { subjects: true, sessions: true } },
    },
  });
}

/** Question counts per user (questions belong to users through their subjects). */
export async function questionCountsByUser(): Promise<Map<string, number>> {
  const rows = await db.$queryRaw<{ userId: string; count: bigint }[]>`
    SELECT s."userId", COUNT(q.id) AS count
    FROM "QuestionLog" q JOIN "Subject" s ON s.id = q."subjectId"
    GROUP BY s."userId"`;
  return new Map(rows.map((r) => [r.userId, Number(r.count)]));
}
