import "server-only";
import type { Prisma } from "@prisma/client";
import { missingBlockTime } from "@/lib/study";

// Marking a block done by hand logs the planned time that wasn't timed, as one
// session per block. Its clientId marks it, so it is never logged twice and can
// be taken back when the status changes.
const doneClientId = (blockId: string) => `block-done:${blockId}`;

/** Logs the missing time of blocks marked done. A session logged earlier is left as it is. */
export async function logDoneBlocks(tx: Prisma.TransactionClient, userId: string, blockIds: string[], now = new Date()) {
  const blocks = await tx.studyBlock.findMany({
    where: { id: { in: blockIds }, userId, proposed: false },
    include: { sessions: { select: { focusedSeconds: true } } },
  });
  const data = blocks.flatMap((b) => {
    const time = missingBlockTime(b, b.sessions.reduce((a, s) => a + s.focusedSeconds, 0), now);
    if (!time) return [];
    return [{ ...time, userId, subjectId: b.subjectId, topicId: b.topicId, studyBlockId: b.id, origin: "MANUAL" as const, clientId: doneClientId(b.id) }];
  });
  if (data.length) await tx.studySession.createMany({ data, skipDuplicates: true });
}

/** Takes back the time logged by marking blocks done. Timed sessions stay. */
export async function unlogDoneBlocks(tx: Prisma.TransactionClient, userId: string, blockIds: string[]) {
  await tx.studySession.deleteMany({ where: { userId, clientId: { in: blockIds.map(doneClientId) } } });
}

/** A real session was added to a block already marked done: it replaces that much of the logged time. */
export async function replaceDoneTime(tx: Prisma.TransactionClient, userId: string, blockId: string | null | undefined, seconds: number) {
  if (!blockId) return;
  const logged = await tx.studySession.findUnique({ where: { userId_clientId: { userId, clientId: doneClientId(blockId) } } });
  if (!logged) return;
  const left = logged.focusedSeconds - seconds;
  if (left < 60) await tx.studySession.delete({ where: { id: logged.id } });
  else await tx.studySession.update({ where: { id: logged.id }, data: { focusedSeconds: left, startedAt: new Date(logged.endedAt.getTime() - left * 1000) } });
}
